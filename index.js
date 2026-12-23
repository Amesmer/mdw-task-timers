/**
 * Host half of the MDW work-timer plugin.
 *
 * Lists the issues assigned to the signed-in user that are currently
 * `in_progress`, starts each timer at the latest timeline transition into
 * `in_progress`, and measures time only inside the Shanghai work calendar:
 * Monday–Friday, 08:30–12:00 and 13:00–17:30 (8 hours per workday).
 *
 * The browser cannot read mdw.hanyunplat.com directly because that API sends
 * no Access-Control-Allow-Origin header. This Host half owns the token and
 * serves a same-origin snapshot below /api/mdw-timers. When measured work
 * exceeds 95% of the issue's estimated hours, it moves the issue to `done`
 * unless an agent task is still active for that issue.
 *
 * The same route accepts a POST that validates a pasted token against
 * `/api/me` and stores it in the credential service, so a rotated token
 * reaches the next read without a restart.
 */

/** Default MDW origin. */
const DEFAULT_BASE_URL = 'https://mdw.hanyunplat.com'

/** Default client refresh cadence, in seconds. */
const DEFAULT_REFRESH_SECONDS = 10

/** Reuse a successful snapshot for this long, so a burst of tabs costs one read. */
const SNAPSHOT_TTL_MS = 3000

/** Workspace and user names change rarely; keep them for five minutes. */
const DIRECTORY_TTL_MS = 5 * 60 * 1000

/** Timeline reads feed a rare transition; cache them for one minute. */
const TIMELINE_TTL_MS = 60 * 1000

/** Do not retry a failed auto-done write on every poll. */
const AUTO_DONE_RETRY_MS = 60 * 1000

/** Per-request upstream timeout. */
const UPSTREAM_TIMEOUT_MS = 12 * 1000

/** Maximum number of workspace or issue reads in flight at once. */
const CONCURRENCY = 4

/** Red at more than 85% of the estimate. */
const WARN_RATIO = 0.85

/** Auto-done at more than 95% of the estimate. */
const DONE_RATIO = 0.95

/** Credential reference, by environment-variable name, that holds the MDW token. */
const TOKEN_REF = 'MDW_API_TOKEN'

/** Reject a paste longer than this instead of storing unrelated text as a token. */
const MAX_TOKEN_LENGTH = 512

/** Shanghai is UTC+8 year-round; working in shifted UTC keeps the arithmetic DST-free. */
const SHANGHAI_OFFSET_MS = 8 * 60 * 60 * 1000

/** One local day in milliseconds. */
const DAY_MS = 24 * 60 * 60 * 1000

/** Morning and afternoon work windows, in milliseconds from local midnight. */
const WORK_WINDOWS = [
  [8.5 * 60 * 60 * 1000, 12 * 60 * 60 * 1000],
  [13 * 60 * 60 * 1000, 17.5 * 60 * 60 * 1000],
]

/** Statuses that are no longer an active agent task. */
const TERMINAL_TASK_STATUSES = new Set([
  'completed', 'complete', 'succeeded', 'success', 'done', 'cancelled', 'canceled',
  'failed', 'failure', 'error', 'timeout', 'timed_out', 'expired', 'skipped', 'stopped',
])

/**
 * Build a failure that the route maps to an HTTP status and a stable code.
 * @param {string} message - user-facing message.
 * @param {number} status - HTTP status to answer with.
 * @param {string} code - stable failure code for the browser.
 * @returns the error.
 */
function failure(message, status, code) {
  const error = new Error(message)
  error.status = status
  error.code = code
  return error
}

/**
 * Normalize a pasted token: trim it, drop one pair of wrapping quotes, a
 * `Bearer` prefix, and every whitespace character, so a copy out of a web page
 * or an `Authorization` header still works.
 * @param {unknown} raw - text pasted by the user.
 * @returns the token text, possibly empty.
 */
export function normalizeTokenInput(raw) {
  let text = String(raw ?? '').trim()
  if (/^".*"$/.test(text) || /^'.*'$/.test(text)) text = text.slice(1, -1).trim()
  return text.replace(/^Bearer\s+/i, '').replace(/\s+/g, '')
}

/**
 * Mask a token for display: keep the first and last four characters only.
 * @param {string} token - token text.
 * @returns a short preview that never reveals the middle of the token.
 */
export function maskToken(token) {
  const points = Array.from(String(token ?? ''))
  if (points.length < 12) return '•'.repeat(6)
  return `${points.slice(0, 4).join('')}…${points.slice(-4).join('')}`
}

/**
 * Read a display name from an MDW `/api/me` profile.
 * @param {unknown} me - `/api/me` response.
 * @returns a name, email, or id, or an empty string.
 */
function accountOf(me) {
  const profile = me !== null && typeof me === 'object' ? me : {}
  for (const field of ['name', 'display_name', 'displayName', 'email', 'username', 'id']) {
    const value = profile[field]
    if (typeof value === 'string' && value.trim() !== '') return value.trim()
  }
  return ''
}

/**
 * Read and validate one plugin config without exposing the token.
 * @param {Record<string, unknown>} raw - resolved Loader config.
 * @returns normalized config with defaults filled.
 */
function normalizeConfig(raw) {
  const source = raw !== null && typeof raw === 'object' ? raw : {}
  const configuredToken = String(source.token ?? '').trim()
  const token = (configuredToken !== '' ? configuredToken : String(process.env.MDW_TOKEN ?? '').trim())
    .replace(/^Bearer\s+/i, '')
  let baseUrl = String(source.baseUrl ?? DEFAULT_BASE_URL).trim().replace(/\/+$/, '')
  try {
    const parsed = new URL(baseUrl)
    const loopback = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1' || parsed.hostname === '::1'
    if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && loopback)) baseUrl = DEFAULT_BASE_URL
  } catch {
    baseUrl = DEFAULT_BASE_URL
  }
  const requestedRefresh = Number(source.refreshSeconds)
  const refreshSeconds = Number.isFinite(requestedRefresh)
    ? Math.min(120, Math.max(5, Math.round(requestedRefresh)))
    : DEFAULT_REFRESH_SECONDS
  const slugs = Array.isArray(source.workspaceSlugs)
    ? source.workspaceSlugs.map(String)
    : typeof source.workspaceSlugs === 'string'
      ? source.workspaceSlugs.split(',')
      : []
  return {
    baseUrl,
    token,
    refreshSeconds,
    autoDone: source.autoDone !== false,
    workspaceSlugs: [...new Set(slugs.map(value => value.trim()).filter(Boolean))],
  }
}

/**
 * Count seconds inside the Shanghai work calendar between two instants.
 * Weekends are skipped; each weekday contributes 08:30–12:00 and 13:00–17:30.
 * @param {number} startMs - inclusive start instant, epoch milliseconds.
 * @param {number} endMs - exclusive end instant, epoch milliseconds.
 * @returns worked seconds, zero when the interval is empty or invalid.
 */
export function businessSecondsBetween(startMs, endMs) {
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) return 0
  const localStart = startMs + SHANGHAI_OFFSET_MS
  const localEnd = endMs + SHANGHAI_OFFSET_MS
  const firstDay = Math.floor(localStart / DAY_MS) * DAY_MS
  const lastDay = Math.floor(localEnd / DAY_MS) * DAY_MS
  let total = 0
  for (let day = firstDay; day <= lastDay; day += DAY_MS) {
    const weekday = new Date(day).getUTCDay()
    if (weekday === 0 || weekday === 6) continue
    for (const [from, to] of WORK_WINDOWS) {
      const start = Math.max(localStart, day + from)
      const end = Math.min(localEnd, day + to)
      if (end > start) total += (end - start) / 1000
    }
  }
  return total
}

/**
 * Read the entries of one issue timeline.
 *
 * MDW answers `/api/issues/:id/timeline` with `{ value: [...], Count }`; a bare
 * array is accepted as well so a route that returns one keeps working.
 *
 * @param {unknown} timeline - timeline response.
 * @returns the activity entries, possibly empty.
 */
function timelineEntries(timeline) {
  if (Array.isArray(timeline)) return timeline
  if (timeline === null || typeof timeline !== 'object') return []
  if (Array.isArray(timeline.value)) return timeline.value
  if (Array.isArray(timeline.activities)) return timeline.activities
  return []
}

/**
 * Read every interval an issue spent in `in_progress` from its timeline.
 *
 * Dragging a card to 待办 and back to 进行中 leaves two intervals, and both
 * count, so the timer keeps the time already worked instead of restarting at
 * the latest transition. A `status_changed` that lands on `in_progress` while
 * an interval is already open does not open a second one.
 *
 * @param {unknown} timeline - `/api/issues/:id/timeline` response.
 * @returns closed intervals, the open one as `to: null`, the latest
 *   `in_progress` transition instant, and whether the response was truncated.
 */
export function inProgressIntervalsFrom(timeline) {
  const entries = timelineEntries(timeline)
  const changes = []
  for (const event of entries) {
    if (event === null || typeof event !== 'object') continue
    if (event.type !== 'activity' || event.action !== 'status_changed') continue
    const to = typeof event.details?.to === 'string' ? event.details.to : ''
    const at = typeof event.created_at === 'string' ? Date.parse(event.created_at) : Number.NaN
    if (to === '' || !Number.isFinite(at)) continue
    changes.push({ at, to })
  }
  changes.sort((left, right) => left.at - right.at)
  const intervals = []
  let openAt = null
  let transitionAt = null
  for (const change of changes) {
    if (change.to !== 'in_progress') {
      if (openAt !== null) {
        if (change.at > openAt) intervals.push({ from: openAt, to: change.at })
        openAt = null
      }
      continue
    }
    transitionAt = change.at
    if (openAt === null) openAt = change.at
  }
  if (openAt !== null) intervals.push({ from: openAt, to: null })
  const count = Number(timeline?.Count ?? timeline?.count)
  return {
    intervals,
    transitionAt,
    truncated: Number.isFinite(count) && count > entries.length,
  }
}

/** Parse a positive estimated-hours value from issue metadata. */
function estimatedHoursOf(issue) {
  const value = issue?.metadata?.estimated_hours
  const hours = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(hours) && hours > 0 ? hours : null
}

/** Whether an agent task row is still active. */
function isActiveTask(task) {
  if (task === null || typeof task !== 'object') return false
  const status = String(task.status ?? '').toLowerCase()
  if (TERMINAL_TASK_STATUSES.has(status)) return false
  return task.completed_at === null || task.completed_at === undefined || task.completed_at === ''
}

/**
 * Compare work rows: over-95 first, then over-85, then the largest ratio, then
 * the oldest in-progress start.
 */
export function compareRows(left, right) {
  const rank = row => row.status === 'done' ? 3 : row.over95 ? 0 : row.over85 ? 1 : 2
  return rank(left) - rank(right)
    || (right.ratio ?? -1) - (left.ratio ?? -1)
    || (Date.parse(left.inProgressAt ?? '') || Number.MAX_SAFE_INTEGER)
      - (Date.parse(right.inProgressAt ?? '') || Number.MAX_SAFE_INTEGER)
}

/**
 * Turn one MDW issue into a browser row.
 *
 * `workedBeforeSeconds` holds the time of every interval that already closed,
 * and `inProgressAt` is the start of the interval that is open right now, so
 * the browser can keep ticking from there: total = before + open interval.
 *
 * @param {Record<string, unknown>} issue - issue from `/api/issues`.
 * @param {Record<string, unknown>} workspace - owning workspace.
 * @param {ReturnType<typeof inProgressIntervalsFrom>} history - in-progress intervals.
 * @param {string} baseUrl - MDW origin for issue links.
 * @param {number} nowMs - snapshot instant.
 * @returns browser-facing work row.
 */
export function normalizeRow(issue, workspace, history, baseUrl, nowMs) {
  const estimatedHours = estimatedHoursOf(issue)
  const stillInProgress = String(issue.status ?? 'in_progress') === 'in_progress'
  let workedBeforeSeconds = 0
  let openAt = null
  for (const interval of history.intervals) {
    if (interval.to === null) {
      if (openAt === null || interval.from < openAt) openAt = interval.from
      continue
    }
    workedBeforeSeconds += businessSecondsBetween(interval.from, interval.to)
  }
  let startAt = null
  let startSource = 'missing'
  let segments = 0
  if (openAt !== null && stillInProgress) {
    startAt = openAt
    startSource = 'timeline'
    segments = history.intervals.length
  } else if (workedBeforeSeconds > 0 || history.transitionAt !== null) {
    // The timeline never settled on an open interval that matches the current
    // status. Keep what already closed and stop ticking until the next read.
    startSource = 'timeline'
    segments = history.intervals.length
  } else {
    const fallback = typeof issue.updated_at === 'string' ? Date.parse(issue.updated_at) : Number.NaN
    if (Number.isFinite(fallback)) {
      startAt = fallback
      startSource = 'fallback'
      segments = 1
    }
  }
  const openSeconds = startAt === null ? 0 : businessSecondsBetween(startAt, nowMs)
  const workedSeconds = Math.floor(workedBeforeSeconds + openSeconds)
  const ratio = estimatedHours === null ? null : workedSeconds / (estimatedHours * 3600)
  const slug = String(workspace.slug ?? '')
  return {
    id: String(issue.id),
    issueIdentifier: typeof issue.identifier === 'string' ? issue.identifier : '',
    issueTitle: typeof issue.title === 'string' ? issue.title : '',
    workspaceSlug: slug,
    workspaceName: String(workspace.name ?? slug),
    status: String(issue.status ?? 'in_progress'),
    estimatedHours,
    inProgressAt: startAt === null ? null : new Date(startAt).toISOString(),
    inProgressAtSource: startSource,
    inProgressSegments: segments,
    inProgressHistoryTruncated: history.truncated === true,
    workedBeforeSeconds: Math.floor(workedBeforeSeconds),
    workedSeconds,
    ratio: ratio === null ? null : Number(ratio.toFixed(4)),
    over85: ratio !== null && ratio > WARN_RATIO,
    over95: ratio !== null && ratio > DONE_RATIO,
    autoDone: false,
    autoDoneSkipped: false,
    autoDoneError: null,
    url: `${baseUrl}/${encodeURIComponent(slug)}/issues/${encodeURIComponent(String(issue.id))}`,
  }
}

/**
 * Create the cached MDW reader used by the route.
 * @param {ReturnType<typeof normalizeConfig>} config - normalized plugin config.
 * @param {import('@deepseek-ai/cordis').Context} ctx - Host context for optional credentials.
 * @returns reader with `snapshot()`, token status and write methods, and `dispose()`.
 */
function createReader(config, ctx) {
  let snapshotCache = null
  let snapshotAt = 0
  let snapshotInFlight = null
  let directoryCache = null
  let directoryAt = 0
  let directoryInFlight = null
  let directoryToken = ''
  const timelineCache = new Map()
  const autoDoneAttempts = new Map()
  const lifetime = new AbortController()
  let disposed = false
  let epoch = 0

  /** Resolve the token per snapshot: stored credential first, then config/env. */
  async function resolveToken() {
    const credentials = ctx.get('credentials')
    if (credentials !== undefined) {
      try {
        const hit = await credentials.resolve(TOKEN_REF)
        if (hit !== undefined && hit.value.length > 0) return hit.value
      } catch {
        // A credentials read failure falls back to the launcher environment.
      }
    }
    if (config.token.length > 0) return config.token
    return String(process.env.MDW_TOKEN ?? '').trim()
  }

  /**
   * Drop every cached read so the next snapshot uses a newly saved token.
   * `epoch` marks the generation, so a read that was already in flight when the
   * token changed never lands in these caches.
   */
  function invalidate() {
    epoch += 1
    snapshotCache = null
    snapshotAt = 0
    directoryCache = null
    directoryAt = 0
    directoryToken = ''
    timelineCache.clear()
    autoDoneAttempts.clear()
  }

  /**
   * Describe the token in use without revealing it.
   * @returns configured state, which layer supplies the value, a masked
   *   preview, whether this Host can store a token, and what clearing the
   *   stored value would fall back to.
   */
  async function tokenStatus() {
    const credentials = ctx.get('credentials')
    const envToken = String(process.env.MDW_TOKEN ?? '').trim()
    const fallback = config.token.length > 0 ? 'config' : envToken.length > 0 ? 'env' : null
    let stored = false
    let writable = credentials !== undefined
    let preview = ''
    if (credentials !== undefined) {
      try {
        const info = await credentials.describe(TOKEN_REF)
        stored = info?.configured === true
        if (typeof info?.writable === 'boolean') writable = info.writable
        if (stored && typeof info?.masked === 'string') preview = info.masked
      } catch {
        // An unreadable credential store still leaves config and env usable.
      }
    }
    const source = stored ? 'stored' : fallback ?? 'none'
    const masked = preview !== ''
      ? preview
      : source === 'config' ? maskToken(config.token)
        : source === 'env' ? maskToken(envToken) : ''
    return {
      configured: source !== 'none',
      source,
      masked,
      writable,
      fallback,
    }
  }

  /**
   * Validate one pasted token against MDW and store it as a credential.
   * @param {unknown} raw - token text from the browser.
   * @returns the account the token belongs to and the new status.
   */
  async function saveToken(raw) {
    const token = normalizeTokenInput(raw)
    if (token.length === 0) throw failure('The MDW token is empty', 400, 'mdw/token-empty')
    if (token.length > MAX_TOKEN_LENGTH) throw failure('The MDW token is too long', 400, 'mdw/token-invalid')
    const credentials = ctx.get('credentials')
    if (credentials === undefined) {
      throw failure('This profile has no credential store to save a token in', 501, 'mdw/token-unwritable')
    }
    const me = await requestJson('/api/me', token, { signal: lifetime.signal })
    if (me === null || typeof me !== 'object' || typeof me.id !== 'string') {
      throw failure('MDW returned an invalid user profile for this token', 502, 'mdw/token-invalid')
    }
    try {
      await credentials.set(TOKEN_REF, token)
    } catch (cause) {
      const detail = cause instanceof Error ? cause.message : String(cause)
      throw failure(`Could not save the MDW token (${detail})`, 500, 'mdw/token-unwritable')
    }
    invalidate()
    return { account: accountOf(me), token: await tokenStatus() }
  }

  /**
   * Remove the stored token, revealing the config or environment layer again.
   * @returns the new status.
   */
  async function clearToken() {
    const credentials = ctx.get('credentials')
    if (credentials === undefined) {
      throw failure('This profile has no credential store to clear', 501, 'mdw/token-unwritable')
    }
    try {
      await credentials.unset(TOKEN_REF)
    } catch (cause) {
      const detail = cause instanceof Error ? cause.message : String(cause)
      throw failure(`Could not clear the MDW token (${detail})`, 500, 'mdw/token-unwritable')
    }
    invalidate()
    return { token: await tokenStatus() }
  }

  /**
   * Fetch JSON from MDW with the plugin token and a workspace fence.
   * @param {string} path - absolute path below the MDW origin.
   * @param {string} token - active token.
   * @param {{ workspaceSlug?: string, method?: string, body?: unknown, signal?: AbortSignal }} options - request shape.
   * @returns parsed JSON, or null for an empty response.
   */
  async function requestJson(path, token, options = {}) {
    if (token.length === 0) {
      const error = new Error('MDW token is not configured')
      error.status = 401
      error.code = 'mdw/no-token'
      throw error
    }
    const headers = { accept: 'application/json', authorization: `Bearer ${token}` }
    if (options.workspaceSlug !== undefined) headers['x-workspace-slug'] = options.workspaceSlug
    if (options.body !== undefined) headers['content-type'] = 'application/json'
    const timeout = AbortSignal.timeout(UPSTREAM_TIMEOUT_MS)
    const combined = options.signal === undefined ? timeout : AbortSignal.any([options.signal, timeout])
    let response
    try {
      response = await fetch(config.baseUrl + path, {
        method: options.method ?? 'GET',
        headers,
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
        signal: combined,
      })
    } catch (cause) {
      const error = new Error(combined.aborted ? 'MDW request timed out' : 'Could not reach MDW')
      error.status = combined.aborted ? 504 : 502
      error.code = 'mdw/transport'
      error.cause = cause
      throw error
    }
    const text = await response.text()
    let body = null
    if (text.length > 0) {
      try { body = JSON.parse(text) } catch { body = null }
    }
    if (!response.ok) {
      const detail = body !== null && typeof body === 'object' && typeof body.error === 'string'
        ? body.error.slice(0, 300)
        : `HTTP ${String(response.status)}`
      const error = new Error(response.status === 401 ? 'MDW token is invalid or expired' : detail)
      error.status = response.status === 401 || response.status === 403 ? response.status : 502
      error.code = 'mdw/upstream'
      throw error
    }
    return body
  }

  /**
   * Read the signed-in user and workspace roster, reusing them briefly.
   * @param {string} token - active token.
   * @param {AbortSignal} signal - reader lifetime.
   * @param {number} readEpoch - cache generation of the calling snapshot.
   * @returns the user profile and visible workspaces.
   */
  async function directory(token, signal, readEpoch) {
    if (directoryCache !== null && directoryToken === token && Date.now() - directoryAt < DIRECTORY_TTL_MS) {
      return directoryCache
    }
    if (directoryInFlight !== null && directoryToken === token) return directoryInFlight
    directoryToken = token
    const pending = Promise.all([
      requestJson('/api/me', token, { signal }),
      requestJson('/api/workspaces', token, { signal }),
    ]).then(([me, workspaces]) => {
      if (me === null || typeof me !== 'object' || typeof me.id !== 'string') {
        throw new Error('MDW returned an invalid user profile')
      }
      if (!Array.isArray(workspaces)) throw new Error('MDW returned an invalid workspace list')
      const value = {
        me,
        workspaces: workspaces.filter(item => item !== null && typeof item === 'object' && typeof item.slug === 'string'),
      }
      if (readEpoch === epoch) {
        directoryCache = value
        directoryAt = Date.now()
      }
      return value
    }).finally(() => { if (directoryInFlight === pending) directoryInFlight = null })
    directoryInFlight = pending
    return pending
  }

  /**
   * Read every in-progress issue assigned to `userId` in one workspace.
   * @returns issue rows.
   */
  async function issuesFor(workspace, userId, token, signal) {
    const issues = []
    let offset = 0
    for (let page = 0; page < 10; page += 1) {
      const params = new URLSearchParams({
        workspace_id: String(workspace.id),
        status: 'in_progress',
        assignee_id: userId,
        limit: '100',
        offset: String(offset),
      })
      const body = await requestJson(`/api/issues?${params.toString()}`, token, {
        workspaceSlug: String(workspace.slug), signal,
      })
      const batch = Array.isArray(body?.issues) ? body.issues : []
      issues.push(...batch.filter(issue => issue !== null && typeof issue === 'object' && issue.status === 'in_progress'))
      const total = Number(body?.total)
      offset += batch.length
      if (batch.length === 0 || !Number.isFinite(total) || offset >= total) break
    }
    return issues
  }

  /**
   * Read one issue timeline, memoized for a minute.
   * @param {Record<string, unknown>} workspace - owning workspace.
   * @param {string} issueId - issue id.
   * @param {string} token - active token.
   * @param {AbortSignal} signal - reader lifetime.
   * @param {number} readEpoch - cache generation of the calling snapshot.
   * @returns the timeline, or null when it could not be read.
   */
  async function timelineFor(workspace, issueId, token, signal, readEpoch) {
    const key = `${String(workspace.id ?? workspace.slug)}:${issueId}`
    const cached = timelineCache.get(key)
    if (cached !== undefined && Date.now() - cached.at < TIMELINE_TTL_MS) return cached.value
    try {
      const value = await requestJson(`/api/issues/${encodeURIComponent(issueId)}/timeline`, token, {
        workspaceSlug: String(workspace.slug), signal,
      })
      if (readEpoch === epoch) timelineCache.set(key, { at: Date.now(), value })
      return value
    } catch (error) {
      if (error.status === 401) throw error
      if (readEpoch === epoch) timelineCache.set(key, { at: Date.now(), value: null })
      return null
    }
  }

  /** Whether an active agent task still owns the issue. */
  async function hasActiveTask(workspace, issueId, token, signal) {
    const body = await requestJson(`/api/issues/${encodeURIComponent(issueId)}/active-task`, token, {
      workspaceSlug: String(workspace.slug), signal,
    })
    return Array.isArray(body?.tasks) && body.tasks.some(isActiveTask)
  }

  /**
   * Move an over-95 issue to done when it has no active agent task.
   * @param {object} row - browser row, updated in place.
   * @param {Record<string, unknown>} workspace - owning workspace.
   * @param {string} token - active token.
   * @param {AbortSignal} signal - reader lifetime.
   * @returns a warning string, or null when nothing needs reporting.
   */
  async function maybeAutoDone(row, workspace, token, signal) {
    if (!config.autoDone || !row.over95 || row.estimatedHours === null || row.inProgressAtSource !== 'timeline') {
      return null
    }
    const lastAttempt = autoDoneAttempts.get(row.id)
    if (lastAttempt !== undefined && Date.now() - lastAttempt < AUTO_DONE_RETRY_MS) return null
    try {
      if (await hasActiveTask(workspace, row.id, token, signal)) {
        row.autoDoneSkipped = true
        return `${row.issueIdentifier || row.id}: auto-done skipped because an agent task is still active`
      }
    } catch (error) {
      if (error.status === 401) throw error
      row.autoDoneSkipped = true
      return `${row.issueIdentifier || row.id}: could not check for active agent tasks (${error.message})`
    }
    autoDoneAttempts.set(row.id, Date.now())
    try {
      await requestJson(`/api/issues/${encodeURIComponent(row.id)}`, token, {
        workspaceSlug: String(workspace.slug),
        method: 'PUT',
        body: { status: 'done' },
        signal,
      })
      row.status = 'done'
      row.autoDone = true
      return null
    } catch (error) {
      if (error.status === 401) throw error
      row.autoDoneError = String(error.message)
      return `${row.issueIdentifier || row.id}: auto-done failed (${error.message})`
    }
  }

  /** Run `worker` over `items` with a small concurrency cap. */
  async function mapLimit(items, limit, worker) {
    const results = new Array(items.length)
    let cursor = 0
    const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (cursor < items.length) {
        const index = cursor
        cursor += 1
        results[index] = await worker(items[index], index)
      }
    })
    await Promise.all(runners)
    return results
  }

  /**
   * Read every in-progress issue once.
   * @param {AbortSignal} signal - reader lifetime.
   * @param {number} readEpoch - cache generation of this read.
   * @returns complete browser snapshot.
   */
  async function collect(signal, readEpoch) {
    const token = await resolveToken()
    const { me, workspaces } = await directory(token, signal, readEpoch)
    const selected = config.workspaceSlugs.length === 0
      ? workspaces
      : workspaces.filter(workspace => config.workspaceSlugs.includes(String(workspace.slug)))
    if (selected.length === 0) {
      return {
        serverTime: new Date().toISOString(),
        issues: [],
        warnings: config.workspaceSlugs.length === 0
          ? []
          : [`No visible workspace matches: ${config.workspaceSlugs.join(', ')}`],
        meta: {
          refreshSeconds: config.refreshSeconds,
          mdwUrl: config.baseUrl,
          warnRatio: WARN_RATIO,
          doneRatio: DONE_RATIO,
          workspaceCount: workspaces.length,
          checkedWorkspaceCount: 0,
          token: await tokenStatus(),
        },
      }
    }
    const settled = await mapLimit(selected, CONCURRENCY, async (workspace) => {
      try {
        return { status: 'fulfilled', value: { workspace, issues: await issuesFor(workspace, me.id, token, signal) } }
      } catch (reason) {
        return { status: 'rejected', reason }
      }
    })
    const authFailure = settled.find(result => result.status === 'rejected' && result.reason?.status === 401)
    if (authFailure !== undefined) throw authFailure.reason
    if (settled.every(result => result.status === 'rejected')) throw settled[0].reason
    const warnings = []
    const pairs = []
    for (let index = 0; index < settled.length; index += 1) {
      const result = settled[index]
      if (result.status === 'fulfilled') {
        for (const issue of result.value.issues) pairs.push({ issue, workspace: result.value.workspace })
      } else {
        warnings.push(`${String(selected[index].name ?? selected[index].slug)}: ${String(result.reason?.message ?? result.reason)}`)
      }
    }
    const nowMs = Date.now()
    const rows = await mapLimit(pairs, CONCURRENCY, async ({ issue, workspace }) => {
      const timeline = await timelineFor(workspace, String(issue.id), token, signal, readEpoch)
      const row = normalizeRow(issue, workspace, inProgressIntervalsFrom(timeline), config.baseUrl, nowMs)
      const warning = await maybeAutoDone(row, workspace, token, signal)
      if (warning !== null) warnings.push(warning)
      return row
    })
    rows.sort(compareRows)
    return {
      serverTime: new Date(nowMs).toISOString(),
      issues: rows,
      warnings,
      meta: {
        refreshSeconds: config.refreshSeconds,
        mdwUrl: config.baseUrl,
        warnRatio: WARN_RATIO,
        doneRatio: DONE_RATIO,
        workspaceCount: workspaces.length,
        checkedWorkspaceCount: selected.length,
        token: await tokenStatus(),
      },
    }
  }

  return {
    /**
     * Return a cached snapshot, or read one now.
     * @param {{ force?: boolean, signal?: AbortSignal }} options - cache bypass and cancellation.
     * @returns browser snapshot.
     */
    async snapshot(options = {}) {
      if (disposed) throw new Error('MDW reader is disposed')
      const force = options.force === true
      const readEpoch = epoch
      if (!force && snapshotCache !== null && Date.now() - snapshotAt < SNAPSHOT_TTL_MS) {
        return { ...snapshotCache, meta: { ...snapshotCache.meta, cached: true } }
      }
      if (snapshotInFlight !== null && snapshotInFlight.epoch === readEpoch) return snapshotInFlight.promise
      const signal = options.signal === undefined
        ? lifetime.signal
        : AbortSignal.any([lifetime.signal, options.signal])
      const entry = { epoch: readEpoch, promise: null }
      entry.promise = collect(signal, readEpoch).then((value) => {
        if (disposed) throw new Error('MDW reader is disposed')
        if (entry.epoch === epoch) {
          snapshotCache = value
          snapshotAt = Date.now()
        }
        return value
      }).finally(() => { if (snapshotInFlight === entry) snapshotInFlight = null })
      snapshotInFlight = entry
      return entry.promise
    },
    /** Drop cached reads so a newly stored token is used by the next snapshot. */
    invalidate,
    /** Describe the token in use, without revealing it. */
    tokenStatus,
    /** Validate and store a pasted token. */
    saveToken,
    /** Remove the stored token. */
    clearToken,
    /** Abort in-flight reads and stop caching. */
    dispose() {
      disposed = true
      lifetime.abort()
    },
  }
}

/**
 * JSON response helper.
 * @param {unknown} body - serializable body.
 * @param {number} status - HTTP status.
 * @returns Fetch response.
 */
function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  })
}

/**
 * Host plugin body: register the authenticated snapshot route and the token
 * write behind it.
 * @param {import('@deepseek-ai/cordis').Context} ctx - Host context carrying Connection.
 * @param {Record<string, unknown>} config - plugin configuration from the patch.
 */
export function apply(ctx, config = {}) {
  const resolved = normalizeConfig(config)
  const reader = createReader(resolved, ctx)
  /** Token state for a response that carries no snapshot. */
  const tokenMeta = async () => {
    try {
      return { token: await reader.tokenStatus() }
    } catch {
      return {}
    }
  }
  ctx.effect(() => {
    const dispose = ctx.connection.fetch.register({
      path: '/api/mdw-timers',
      methods: ['GET', 'POST'],
      requestBody: 'buffered',
      fetch: async (request) => {
        if (request.method === 'POST') {
          try {
            const body = await request.json().catch(() => null)
            if (body === null || typeof body !== 'object' || Array.isArray(body)) {
              return json({ error: { code: 'mdw/bad-request', message: 'Expected a JSON object body', status: 400 } }, 400)
            }
            if (body.clearToken === true) {
              const cleared = await reader.clearToken()
              return json({ ok: true, ...cleared })
            }
            const saved = await reader.saveToken(body.token)
            return json({ ok: true, ...saved })
          } catch (error) {
            if (request.signal.aborted) return new Response(null, { status: 499 })
            const status = typeof error?.status === 'number' ? error.status : 502
            const message = error instanceof Error ? error.message : 'Could not save the MDW token'
            return json({ error: { code: error?.code ?? 'mdw/token-failed', message, status }, meta: await tokenMeta() }, status)
          }
        }
        const force = new URL(request.url).searchParams.get('refresh') === '1'
        try {
          const snapshot = await reader.snapshot({ force })
          return json(snapshot)
        } catch (error) {
          if (request.signal.aborted) return new Response(null, { status: 499 })
          const status = error?.status === 401 ? 401 : error?.status === 403 ? 403 : error?.status === 504 ? 504 : 502
          const message = error instanceof Error ? error.message : 'MDW snapshot failed'
          return json({ error: { code: error?.code ?? 'mdw/failed', message, status }, meta: await tokenMeta() }, status)
        }
      },
    })
    return () => {
      reader.dispose()
      void dispose()
    }
  }, 'mdw-task-timers: exact Fetch routes')
  ctx.effect(() => ctx.on('credentials/reference-updated', (ref) => {
    if (String(ref) === TOKEN_REF) reader.invalidate()
  }), 'mdw-task-timers: stored token change')
}

/** Required Host service: the authenticated exact-Fetch carrier. */
export const inject = ['connection']
