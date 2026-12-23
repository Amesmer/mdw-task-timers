# MDW in-progress work timers

Adds an **MDW 工时** entry to the DSH left sidebar with a full-page work view,
and keeps a compact timer dock above the composer. Both show the MDW issue cards
assigned to the signed-in account that are currently `in_progress`, with a
work-hour timer, estimate, completion percentage, 85% red marking, and optional
95% auto-done. Both also carry a **更换 Token** button that validates and
replaces the MDW API token without editing the profile or restarting the Host.

## Install

Requires DSH `^0.3.0-rc.2` (see `engines.dsh`) and network access to your MDW
origin.

1. Add this directory as a plugin: DSH → **Plugins** → **Add plugin**, then pick
   `mdw-task-timers/`. If the sidebar entry does not appear, refresh the page.
2. Open the **MDW 工时** entry and save a `mul_…` token with **更换 Token**.

No token belongs in `cordis.patch.yml`: the patched row leaves `token` empty, and
the plugin reads the token saved through the button (kept in the local credential
store) or `MDW_TOKEN` from its launch environment.

## Left sidebar entry and page

- The sidebar row id is `mdw-work`; its label comes from the plugin locale
  (`MDW 工时` / `MDW work`).
- The same id is registered as the root-scoped `main` key. Selecting the row
  opens the full work page without changing the current Session.
- The page shows the same live data as the dock, with a larger timer, a
  progress bar, workspace/estimate/status metadata, refresh, and a
  **Back to chat** action.
- The composer dock gains a list button that opens the same page.
- Collapsing the left sidebar keeps the entry in the icon rail.
- The dock header's key button and the page's **更换 Token** button open the
  same token editor.

## What it shows

- One row per issue assigned to me with status `in_progress`, across every
  visible MDW workspace.
- Issue identifier/title, workspace, estimate (`metadata.estimated_hours`),
  worked time, and completion percent.
- Worked time is the sum of every interval the issue spent in `in_progress`,
  read from the `status_changed` activities in its timeline. Dragging a card to
  待办 and back to 进行中 starts a second interval instead of resetting the
  timer, so the hours already worked stay counted; the row shows how many
  intervals make up the total.
- If the timeline has no `in_progress` transition at all, the row falls back to
  `updated_at` for display, but auto-done is not attempted from a fallback.
- The open interval advances once per second in the browser: the Host sends the
  closed intervals' seconds plus the instant the current interval started, so a
  long-running card keeps ticking without re-reading the timeline. The list
  syncs every 10 seconds by default; manual refresh bypasses the short Host
  cache.
- The timer advances once per second. The list syncs every 10 seconds by
  default; manual refresh bypasses the short Host cache.

## Work calendar

Work time is counted in Asia/Shanghai, Monday through Friday, inside:

- 08:30–12:00
- 13:00–17:30

That is 8 hours per workday; lunch and weekends are excluded. Public holidays
are not excluded. Time spent outside these windows is not counted, and each
closed interval ends exactly at its status-change instant. The calculation is
duplicated in the Host (for the closed intervals and the thresholds) and in the
browser (for the per-second display of the open interval), using the same
windows.

## 85% and 95%

- `worked time > 85% × estimated_hours`: the entire row turns red.
- `worked time > 95% × estimated_hours`: the Host attempts to move the linked
  issue to `done` with `PUT /api/issues/<id>` and body `{ status: 'done' }`.
- Both thresholds use the accumulated time of every in-progress interval.
- Before auto-done, the Host calls `/api/issues/<id>/active-task`. If any agent
  task is still active, it skips auto-done and reports the reason in the dock.
- Auto-done requires a timeline-derived in-progress interval and a positive
  estimate. Failed writes are retried after 60 seconds and reported in the
  dock. Auto-done can be disabled with `autoDone: false`.

## Data path and token

The browser does not call `mdw.hanyunplat.com` directly: the MDW API does not
send a CORS `Access-Control-Allow-Origin` header. The Host half owns the token
and reads:

- `GET /api/me`
- `GET /api/workspaces`
- `GET /api/issues?workspace_id=…&status=in_progress&assignee_id=…`
- `GET /api/issues/<id>/timeline`
- `GET /api/issues/<id>/active-task` (only at the auto-done threshold)
- `PUT /api/issues/<id>` (only for auto-done)

The timeline answers `{ value: [...], Count }`; a bare array is accepted too.
Only `activity` entries with `action: 'status_changed'` matter, and their
`details.to` / `details.from` name the status move. When `Count` exceeds the
returned entries the row is marked `inProgressHistoryTruncated` and the total
is an undercount rather than a guess.

It then serves the joined snapshot over the authenticated same-origin route
`/api/mdw-timers`. The token stays on the Host and is never included in the
browser response; the response carries only which layer supplies the token, a
masked preview, and whether this Host can store one.

## Changing the token

The composer dock shows a key button next to refresh, and the full page shows a
labelled **更换 Token** button in its action row; both open the same inline
editor. When a sync fails because the token was rejected, the dock's key button
turns red and the error notice offers the same action beside **重试**.

1. The editor names the layer currently in use (token saved on this machine,
   the plugin configuration, or the `MDW_TOKEN` environment variable) and shows
   a masked preview.
2. Paste a `mul_…` token and choose **保存并验证**. The Host calls `/api/me`
   with that token first; only a token MDW accepts is stored, and the reply
   names the account it belongs to.
3. The token is written to the credential store as the `MDW_API_TOKEN`
   reference (`<harness home>/.credentials.yaml`), which the credential service
   ranks above the configuration and the launch environment. Cached reads are
   dropped, so the next sync already uses the new token; no restart is needed.

Storing a new token needs the Host's credential service. When a profile has
none, or the store refuses the write, the editor says so and reports the
failure instead of pretending to save. **清除已保存的 Token** removes the
stored value and reveals whatever the configuration or environment supplies;
the editor states that fallback before you clear it and asks for a second click
before deleting, because only re-pasting restores it. A bare `Bearer …` paste,
wrapping quotes, and stray whitespace are normalized. The pasted value survives
closing the editor, so a mis-click on the trigger does not lose it.

## Configuration

| Field | Default | Meaning |
|---|---|---|
| `baseUrl` | `https://mdw.hanyunplat.com` | MDW origin; plain HTTP is accepted only for loopback tests |
| `token` | — | MDW API token (`mul_…`) used until one is saved from the UI; when empty, the Host reads `MDW_TOKEN` from its launch environment |
| `refreshSeconds` | `10` | Snapshot age before a new MDW read; clamped 5–120 |
| `autoDone` | `true` | Move an issue to Done above 95% when no agent task is active |
| `workspaceSlugs` | all visible | Optional comma list or YAML list of workspace slugs |

The Host resolves the token in this order: the `MDW_API_TOKEN` credential, then
`token` here, then `MDW_TOKEN` from the launch environment. A token saved with
the button therefore wins over this row. Leave `token` empty and launch the Host
with `MDW_TOKEN` to keep the secret out of configuration entirely.

## Limits

- Only issues assigned to the token's user with `status=in_progress` are listed.
- Public holidays are not excluded, and a workday is always 8 hours.
- Timeline reads dominate the request count (one per active issue, cached for a
  minute).
- Auto-done is a real mutation. It refuses while an agent task is active, but it
  cannot know whether the remaining work needs human review; disable it with
  `autoDone: false` if the estimate is only advisory.
- Saving a token needs the credential service and a reachable MDW: the token is
  validated against `/api/me` before it is stored, so an unreachable MDW or a
  rejected token stores nothing and reports why.
- Turning the plugin off removes the dock and stops new MDW reads; a read
  already in flight finishes within its 12-second timeout.
