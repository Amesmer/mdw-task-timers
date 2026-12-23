window.__ModuleLoader__.load({
  id: '@local/mdw-task-timers',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'mdwTaskTimers'
    const COLLAPSED_KEY = 'dsh.mdw-task-timers.collapsed'

    const zh = {
      title: 'MDW 进行中工时',
      'nav.label': 'MDW 工时',
      'header.count': '{count} 个进行中',
      'header.collapse': '收起 MDW 进行中工时',
      'header.expand': '展开 MDW 进行中工时',
      'action.refresh': '立即刷新',
      'action.retry': '重试',
      'action.openPage': '打开完整页面',
      'action.back': '返回对话',
      'sync.updated': '{time} 更新',
      'sync.waiting': '等待同步',
      'sync.refreshing': '正在刷新',
      'sync.every': '每 {seconds} 秒自动同步',
      'status.in_progress': '进行中',
      'status.done': '已完成',
      'status.autoDone': '已自动完成',
      'status.unknown': '状态未知',
      'time.unknown': '未找到进入进行中的时间',
      'time.ariaWork': '已投入 {duration}',
      'estimate.label': '预估 {hours}h',
      'progress.label': '{percent}%',
      'progress.aria': '已投入 {duration}，预估 {hours} 小时，完成 {percent}%',
      'history.segments': '累计 {count} 段进行中',
      'history.segmentsHint': '该任务多次进入进行中，这里显示所有时段累计的工时',
      'empty.title': '当前没有进行中的任务',
      'empty.hint': '按工作日 08:30–12:00 / 13:00–17:30 计工时 · 上次同步 {time}',
      'page.subtitle': '工作日 08:30–12:00 / 13:00–17:30 · 8 小时/天',
      'page.total': '{count} 个进行中',
      'page.worked': '已投入',
      'page.estimate': '预估 {hours}h',
      'page.progress': '{percent}%',
      'page.over85': '已超过预估工时的 85%',
      'page.over95': '已超过预估工时的 95%',
      'autoDone.done': '已达到预估工时的 95%，已自动移到 Done',
      'autoDone.skipped': '仍有运行中的 agent 任务，未自动完成',
      'autoDone.failed': '自动移到 Done 失败',
      'loading': '正在连接 MDW…',
      'error.title': '无法同步 MDW',
      'error.stale': '同步失败，显示上次结果',
      'error.short': '同步失败',
      'error.staleShort': '数据已过期',
      'error.token': 'MDW Token 无效或已过期。点「更换 Token」保存新的 Token，然后重试。',
      'error.network': '无法连接 MDW，请检查网络或地址',
      'warning.partial': '{count} 个空间未能同步',
      'task.untitled': '未命名任务',
      'openIssue': '在 MDW 中打开 {identifier}',
      'openMdw': '打开 MDW',
      'workspaceTitle': '空间：{name}',
      'action.token': '更换 Token',
      'token.title': 'MDW Token',
      'token.label': 'MDW API Token',
      'token.placeholder': '粘贴 mul_ 开头的 Token',
      'token.status': '当前使用：{source}',
      'token.status.stored': '本机保存的 Token',
      'token.status.config': '插件配置中的 Token',
      'token.status.env': '环境变量 MDW_TOKEN',
      'token.status.none': '尚未配置 Token',
      'token.statusUnknown': '无法读取 Token 状态',
      'token.save': '保存并验证',
      'token.saving': '正在验证…',
      'token.cancel': '取消',
      'token.close': '完成',
      'token.saved': '已保存并验证通过 · {account}',
      'token.savedNoAccount': '已保存并验证通过',
      'token.cleared': '已清除本机保存的 Token',
      'token.clearedReveal': '已清除，现在使用{source}',
      'token.empty': '请先粘贴 Token',
      'token.invalid': 'Token 无效或已过期，未保存',
      'token.unavailable': '此环境无法保存 Token：凭据服务不可用。',
      'token.clear': '清除已保存的 Token',
      'token.clearReveal': '清除后回退到{source}。',
      'token.clearNone': '清除后将没有可用 Token，同步会失败。',
      'token.clearConfirm': '确认清除',
      'token.clearConfirmHint': '再次点击将删除本机保存的 Token，只能重新粘贴恢复。',
      'token.help': '在 MDW 账号设置里生成 Token。保存后立即生效，无需重启。',
      'token.reveal': '显示 Token',
      'token.hide': '隐藏 Token',
    }

    const en = {
      title: 'MDW in-progress work',
      'nav.label': 'MDW work',
      'header.count': '{count} in progress',
      'header.collapse': 'Collapse MDW in-progress work',
      'header.expand': 'Expand MDW in-progress work',
      'action.refresh': 'Refresh now',
      'action.retry': 'Retry',
      'action.openPage': 'Open full page',
      'action.back': 'Back to chat',
      'sync.updated': 'Updated {time}',
      'sync.waiting': 'Waiting to sync',
      'sync.refreshing': 'Refreshing',
      'sync.every': 'Syncs every {seconds}s',
      'status.in_progress': 'In progress',
      'status.done': 'Done',
      'status.autoDone': 'Auto-done',
      'status.unknown': 'Status unknown',
      'time.unknown': 'No in-progress start time',
      'time.ariaWork': 'Spent {duration}',
      'estimate.label': 'Estimate {hours}h',
      'progress.label': '{percent}%',
      'progress.aria': 'Spent {duration}, estimate {hours} hours, {percent}% complete',
      'history.segments': '{count} in-progress periods',
      'history.segmentsHint': 'This issue entered in-progress more than once; the timer sums every period',
      'empty.title': 'No issues in progress',
      'empty.hint': 'Counts Monday–Friday 08:30–12:00 and 13:00–17:30 · last synced {time}',
      'page.subtitle': 'Mon–Fri 08:30–12:00 / 13:00–17:30 · 8h/day',
      'page.total': '{count} in progress',
      'page.worked': 'Spent',
      'page.estimate': 'Estimate {hours}h',
      'page.progress': '{percent}%',
      'page.over85': 'Over 85% of the estimate',
      'page.over95': 'Over 95% of the estimate',
      'autoDone.done': 'Reached 95% of the estimate and was moved to Done',
      'autoDone.skipped': 'An agent task is still active, so auto-done was skipped',
      'autoDone.failed': 'Moving the issue to Done failed',
      'loading': 'Connecting to MDW…',
      'error.title': 'Could not sync MDW',
      'error.stale': 'Sync failed; showing the last result',
      'error.short': 'Sync failed',
      'error.staleShort': 'Data is stale',
      'error.token': 'The MDW token is invalid or expired. Use Change token to save a new one, then retry.',
      'error.network': 'Could not reach MDW; check the network or base URL',
      'warning.partial': '{count} workspace(s) could not sync',
      'task.untitled': 'Untitled task',
      'openIssue': 'Open {identifier} in MDW',
      'openMdw': 'Open MDW',
      'workspaceTitle': 'Workspace: {name}',
      'action.token': 'Change token',
      'token.title': 'MDW token',
      'token.label': 'MDW API token',
      'token.placeholder': 'Paste the mul_ token',
      'token.status': 'Using {source}',
      'token.status.stored': 'the token saved on this machine',
      'token.status.config': 'the token in the plugin configuration',
      'token.status.env': 'the MDW_TOKEN environment variable',
      'token.status.none': 'No token configured',
      'token.statusUnknown': 'Token state unavailable',
      'token.save': 'Save and verify',
      'token.saving': 'Verifying…',
      'token.cancel': 'Cancel',
      'token.close': 'Done',
      'token.saved': 'Saved and verified · {account}',
      'token.savedNoAccount': 'Saved and verified',
      'token.cleared': 'Removed the saved token',
      'token.clearedReveal': 'Removed; now using {source}',
      'token.empty': 'Paste a token first',
      'token.invalid': 'MDW rejected this token, so nothing was saved',
      'token.unavailable': 'This profile cannot store a token: the credential service is unavailable.',
      'token.clear': 'Remove saved token',
      'token.clearReveal': 'Removing it falls back to {source}.',
      'token.clearNone': 'Removing it leaves no token, so syncing will fail.',
      'token.clearConfirm': 'Confirm removal',
      'token.clearConfirmHint': 'Click again to delete the saved token; only re-pasting restores it.',
      'token.help': 'Create a token in your MDW account settings. It takes effect immediately, with no restart.',
      'token.reveal': 'Show token',
      'token.hide': 'Hide token',
    }

    const CSS = `
      .mdwtt-root {
        box-sizing: border-box;
        flex: none;
        overflow: hidden;
        width: calc(100% - var(--dsh-composer-side-clearance) - var(--dsh-composer-side-clearance) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset));
        max-width: calc(var(--dsh-composer-card-max-width) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset));
        margin: 0 auto;
        border: 0;
        --dsw-elevation-stroke-color: var(--dsw-alias-border-l1);
        border-radius: var(--dsw-radius-lg);
        background: var(--dsw-specific-menu);
        backdrop-filter: var(--dsw-menu-backdrop-filter);
        box-shadow: var(--dsw-elevation-panel);
        --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
        --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
        color: var(--dsw-alias-label-primary);
        font-size: 13px;
        line-height: 20px;
      }
      .mdwtt-body { display: flex; flex-direction: column; gap: 2px; padding: 2px 12px 6px; }
      .mdwtt-body[hidden] { display: none; }
      .mdwtt-head { display: flex; align-items: center; gap: 8px; min-height: 34px; padding: 2px 12px 2px; }
      .mdwtt-toggle {
        display: flex; align-items: center; gap: 8px; flex: 1; min-width: 0;
        margin: 0; padding: 0; border: 0; background: transparent;
        color: inherit; font: inherit; text-align: left; cursor: pointer;
      }
      .mdwtt-toggle:focus-visible { outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 2px; border-radius: var(--dsw-radius-sm); }
      .mdwtt-mark { display: grid; flex: none; place-items: center; width: 18px; height: 18px; color: var(--dsw-alias-label-tertiary); }
      .mdwtt-title {
        flex: 0 1 auto; min-width: 0; overflow: hidden; font-size: 13px; line-height: 24px;
        font-weight: 500; text-overflow: ellipsis; white-space: nowrap;
      }
      .mdwtt-badge {
        flex: none; box-sizing: border-box; min-width: 18px; height: 18px; padding: 0 5px;
        border-radius: 9px; background: var(--dsw-alias-state-business-tertiary);
        color: var(--dsw-alias-state-business-primary);
        font-size: 11px; font-weight: 500; line-height: 18px; text-align: center;
        font-variant-numeric: tabular-nums;
      }
      .mdwtt-chevron { display: grid; flex: none; place-items: center; color: var(--dsw-alias-label-tertiary); transition: transform 120ms ease; }
      .mdwtt-toggle[aria-expanded="false"] .mdwtt-chevron { transform: rotate(-90deg); }
      .mdwtt-actions { display: flex; flex: none; align-items: center; gap: 4px; min-width: 0; }
      .mdwtt-sync { display: inline-flex; align-items: center; gap: 5px; max-width: 190px; overflow: hidden; color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 18px; white-space: nowrap; text-overflow: ellipsis; }
      .mdwtt-sync[data-tone="error"] { color: var(--dsw-alias-state-error-primary); }
      .mdwtt-sync[data-tone="stale"] { color: var(--dsw-alias-state-warn-primary); }
      .mdwtt-alert {
        display: inline-flex; flex: none; align-items: center; gap: 4px; max-width: 120px;
        padding: 0 6px; border-radius: 9px;
        background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent);
        color: var(--dsw-alias-state-warn-primary); font-size: 11px; line-height: 18px; white-space: nowrap;
      }
      .mdwtt-alert[data-tone="error"] {
        background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent);
        color: var(--dsw-alias-state-error-primary);
      }
      .mdwtt-alert svg { flex: none; }
      .mdwtt-iconbtn {
        display: inline-grid; flex: none; place-items: center; width: 28px; height: 28px; padding: 0;
        border: 0; border-radius: var(--dsw-radius-sm); background: transparent;
        color: var(--dsw-alias-label-tertiary); cursor: pointer;
      }
      .mdwtt-iconbtn:disabled { cursor: default; opacity: 0.45; }
      .mdwtt-iconbtn[data-active="true"] {
        background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 12%, transparent);
        color: var(--dsw-alias-state-business-primary);
      }
      .mdwtt-iconbtn[data-tone="error"] {
        background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent);
        color: var(--dsw-alias-state-error-primary);
      }
      .mdwtt-iconbtn[data-busy="true"] svg { animation: mdwtt-spin 0.9s linear infinite; }
      @keyframes mdwtt-spin { to { transform: rotate(360deg); } }
      @media (prefers-reduced-motion: reduce) { .mdwtt-iconbtn[data-busy="true"] svg { animation: none; } }
      @media (hover: hover) { .mdwtt-iconbtn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); } }
      .mdwtt-iconbtn:focus-visible { outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 1px; }
      .mdwtt-list { display: flex; flex-direction: column; gap: 0; max-height: 184px; margin: 0; padding: 0; overflow-y: auto; overscroll-behavior: contain; list-style: none; }
      .mdwtt-rowitem { list-style: none; }
      .mdwtt-rowitem + .mdwtt-rowitem { border-top: 0.5px solid var(--dsw-alias-border-l1); }
      .mdwtt-row {
        display: flex; align-items: center; gap: 8px; box-sizing: border-box; width: 100%;
        min-height: 30px; padding: 3px 2px; border-radius: var(--dsw-radius-sm);
        color: inherit; font: inherit; text-align: left; text-decoration: none;
      }
      a.mdwtt-row { cursor: pointer; }
      @media (hover: hover) { .mdwtt-row:hover { background: var(--dsw-alias-interactive-bg-hover); } }
      a.mdwtt-row:focus-visible { outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 2px; }
      .mdwtt-dot { flex: none; width: 7px; height: 7px; border-radius: 50%; background: var(--dsw-alias-label-tertiary); }
      .mdwtt-row[data-status="in_progress"] .mdwtt-dot { background: var(--dsw-alias-state-business-primary); animation: mdwtt-pulse 2s ease-out infinite; }
      .mdwtt-row[data-status="done"] .mdwtt-dot,
      .mdwtt-row[data-status="autoDone"] .mdwtt-dot { background: var(--dsw-alias-state-success-primary); animation: none; }
      .mdwtt-row[data-over="true"] .mdwtt-dot { background: var(--dsw-alias-state-error-primary); animation: none; }
      @keyframes mdwtt-pulse {
        0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--dsw-alias-state-success-primary) 40%, transparent); }
        70% { box-shadow: 0 0 0 4px transparent; }
        100% { box-shadow: 0 0 0 0 transparent; }
      }
      @media (prefers-reduced-motion: reduce) { .mdwtt-row[data-status="in_progress"] .mdwtt-dot { animation: none; } }
      .mdwtt-link { display: flex; align-items: baseline; gap: 6px; flex: 1; min-width: 0; color: inherit; text-decoration: none; }
      .mdwtt-id { flex: none; color: var(--dsw-alias-label-tertiary); font-family: var(--ds-font-family-code); font-size: 11px; line-height: 18px; }
      .mdwtt-name { min-width: 0; overflow: hidden; font-size: 13px; line-height: 20px; text-overflow: ellipsis; white-space: nowrap; }
      .mdwtt-link:hover .mdwtt-name { color: var(--dsw-alias-brand-primary); text-decoration: underline; }
      .mdwtt-ext { flex: none; color: var(--dsw-alias-label-tertiary); }
      .mdwtt-workspace { flex: none; max-width: 130px; overflow: hidden; color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 18px; text-overflow: ellipsis; white-space: nowrap; }
      .mdwtt-status { flex: none; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 18px; white-space: nowrap; }
      .mdwtt-row[data-status="autoDone"] .mdwtt-status { color: var(--dsw-alias-state-success-primary); }
      .mdwtt-progress {
        flex: none; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 18px;
        font-variant-numeric: tabular-nums; white-space: nowrap;
      }
      .mdwtt-progress[data-over="true"] { color: var(--dsw-alias-state-error-primary); font-weight: 600; }
      .mdwtt-progress[data-over95="true"] {
        padding: 0 4px; border-radius: var(--dsw-radius-xs);
        background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent);
      }
      .mdwtt-progress-sub { color: var(--dsw-alias-label-tertiary); font-weight: 400; }
      .mdwtt-row[data-over="true"] { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 5%, transparent); }
      .mdwtt-row[data-over="true"] .mdwtt-name,
      .mdwtt-row[data-over="true"] .mdwtt-time,
      .mdwtt-row[data-over="true"] .mdwtt-status { color: var(--dsw-alias-state-error-primary); }
      .mdwtt-clock { display: flex; flex: none; align-items: baseline; margin-left: auto; text-align: right; font-variant-numeric: tabular-nums; }
      .mdwtt-time { min-width: 58px; color: var(--dsw-alias-label-primary); font-family: var(--ds-font-family-code); font-size: 12px; line-height: 18px; text-align: right; white-space: nowrap; }
      .mdwtt-root[data-stale="true"] .mdwtt-time { color: var(--dsw-alias-state-warn-primary); }
      .mdwtt-empty { display: flex; align-items: center; gap: 10px; padding: 2px 2px 4px; color: var(--dsw-alias-label-tertiary); }
      .mdwtt-empty-mark { display: grid; flex: none; place-items: center; width: 20px; height: 20px; }
      .mdwtt-empty-text { display: flex; flex: 1; min-width: 0; flex-direction: column; gap: 1px; }
      .mdwtt-empty-title { color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 18px; }
      .mdwtt-empty-hint { font-size: 11px; line-height: 16px; }
      .mdwtt-notice { display: flex; align-items: center; gap: 8px; padding: 4px 2px 5px; color: var(--dsw-alias-state-error-primary); font-size: 12px; line-height: 18px; }
      .mdwtt-notice-icon { display: grid; flex: none; place-items: center; width: 16px; height: 16px; }
      .mdwtt-notice-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .mdwtt-notice-text strong { font-weight: 500; }
      .mdwtt-notice[data-wrap="true"] .mdwtt-notice-text { white-space: normal; overflow-wrap: anywhere; }
      .mdwtt-retry { flex: none; margin-left: auto; padding: 2px 8px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm); background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 11px; line-height: 18px; cursor: pointer; }
      .mdwtt-retry:focus-visible { outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 1px; }
      .mdwtt-warning { padding: 2px 2px 0 25px; color: var(--dsw-alias-state-warn-primary); font-size: 11px; line-height: 16px; }
      .mdwtt-open { display: inline-flex; margin-top: 2px; color: var(--dsw-alias-brand-primary); font-size: 11px; line-height: 16px; text-decoration: none; }
      .mdwtt-open:hover { text-decoration: underline; }
      .mdwtt-open:focus-visible { outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 2px; border-radius: var(--dsw-radius-sm); }
      @media (max-width: 760px) { .mdwtt-workspace { display: none; } }
      @media (max-width: 620px) { .mdwtt-sync { display: none; } .mdwtt-progress-sub { display: none; } }
      @media (max-width: 480px) { .mdwtt-alert { max-width: 72px; overflow: hidden; text-overflow: ellipsis; } }
      .mdwtt-retry[data-token="true"] { margin-left: 6px; }

      .mdw-token {
        display: flex; flex-direction: column; gap: 6px; box-sizing: border-box;
        padding: 8px 10px 9px; border: 0.5px solid var(--dsw-alias-border-l1);
        border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-primary);
      }
      .mdw-token--dock { margin: 2px 0 6px; }
      .mdw-token--page { gap: 8px; margin: 0 0 16px; padding: 14px 16px 16px; border-radius: var(--dsw-radius-lg); }
      .mdw-token-head { display: flex; align-items: center; gap: 6px; min-width: 0; }
      .mdw-token-icon { display: grid; flex: none; place-items: center; width: 16px; height: 16px; color: var(--dsw-alias-brand-primary); }
      .mdw-token-title { flex: none; font-size: 12px; line-height: 18px; font-weight: 500; }
      .mdw-token--page .mdw-token-title { font-size: 13px; line-height: 20px; }
      .mdw-token-state {
        min-width: 0; overflow: hidden; color: var(--dsw-alias-label-tertiary);
        font-size: 11px; line-height: 18px; text-overflow: ellipsis; white-space: nowrap;
      }
      .mdw-token-field {
        display: flex; align-items: center; gap: 4px; box-sizing: border-box; height: 28px;
        padding: 0 4px 0 8px; border: 0.5px solid var(--dsw-alias-border-l2);
        border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-base);
      }
      .mdw-token-field:focus-within {
        border-color: var(--dsw-alias-state-business-primary);
        outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
        outline-offset: 1px;
      }
      .mdw-token-input {
        flex: 1; min-width: 0; height: 100%; padding: 0; border: 0; background: transparent;
        color: inherit; font-family: var(--ds-font-family-code); font-size: 12px; line-height: 18px;
      }
      .mdw-token-input:focus { outline: none; }
      .mdw-token-input::placeholder { color: var(--dsw-alias-label-tertiary); font-family: var(--dsw-font-family); }
      .mdw-token-reveal {
        flex: none; padding: 3px 5px; border: 0; border-radius: var(--dsw-radius-xs);
        background: transparent; color: var(--dsw-alias-label-tertiary);
        font: inherit; font-size: 11px; line-height: 16px; cursor: pointer;
      }
      @media (hover: hover) {
        .mdw-token-reveal:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
      }
      .mdw-token-reveal:focus-visible {
        outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
        outline-offset: 1px;
      }
      .mdw-token-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
      .mdw-token-primary, .mdw-token-secondary {
        display: inline-flex; flex: none; align-items: center; justify-content: center;
        box-sizing: border-box; height: 26px; padding: 0 10px;
        border: 0.5px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm);
        background: transparent; color: var(--dsw-alias-label-primary);
        font: inherit; font-size: 12px; line-height: 18px; white-space: nowrap; cursor: pointer;
      }
      .mdw-token-primary {
        border-color: transparent; font-weight: 500;
        background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 14%, transparent);
        color: var(--dsw-alias-state-business-primary);
      }
      .mdw-token-primary:disabled, .mdw-token-secondary:disabled { cursor: default; opacity: 0.45; }
      @media (hover: hover) {
        .mdw-token-primary:hover:not(:disabled) {
          background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 22%, transparent);
        }
        .mdw-token-secondary:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
      }
      .mdw-token-primary:focus-visible, .mdw-token-secondary:focus-visible {
        outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
        outline-offset: 1px;
      }
      .mdw-token-message { font-size: 11px; line-height: 16px; overflow-wrap: anywhere; }
      .mdw-token-message:empty { display: none; }
      .mdw-token-message[data-tone="error"] { color: var(--dsw-alias-state-error-primary); }
      .mdw-token-message[data-tone="success"] { color: var(--dsw-alias-state-success-primary); }
      .mdw-token-note { color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 16px; }
      .mdw-token-note[data-tone="error"] { color: var(--dsw-alias-state-error-primary); }
      .mdw-token-mask { font-family: var(--ds-font-family-code); }
      .mdw-token-link { color: var(--dsw-alias-brand-primary); text-decoration: none; }
      .mdw-token-link:hover { text-decoration: underline; }
      .mdw-token-link:focus-visible {
        outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
        outline-offset: 2px; border-radius: var(--dsw-radius-sm);
      }
      .mdw-token-clear { margin-left: auto; color: var(--dsw-alias-state-error-primary); }
      .mdw-token-clear[data-confirm="true"] {
        border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, transparent);
        background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent);
        font-weight: 500;
      }
      .mdw-token--page .mdw-token-primary, .mdw-token--page .mdw-token-secondary { height: 28px; }

      .mdwpage {
        box-sizing: border-box; height: 100%; overflow-y: auto;
        background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary);
        --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
        --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
      }
      .mdwpage-inner { box-sizing: border-box; width: min(100%, 980px); margin: 0 auto; padding: calc(var(--dsh-frame-top-clearance, 0px) + 28px) 24px 40px; }
      .mdwpage-head { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 16px; margin-bottom: 18px; }
      .mdwpage-mark { display: grid; flex: none; place-items: center; width: 30px; height: 30px; margin-top: 1px; color: var(--dsw-alias-brand-primary); }
      .mdwpage-titles { min-width: 0; }
      .mdwpage-title { margin: 0; font-size: 20px; line-height: 28px; font-weight: 600; }
      .mdwpage-subtitle { margin: 4px 0 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
      .mdwpage-actions { display: flex; flex: none; align-items: center; gap: 8px; margin-left: auto; padding-top: 2px; }
      .mdwpage-sync { color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 18px; white-space: nowrap; }
      .mdwpage-sync[data-tone="error"] { color: var(--dsw-alias-state-error-primary); }
      .mdwpage-sync[data-tone="stale"] { color: var(--dsw-alias-state-warn-primary); }
      .mdwpage-button {
        display: inline-flex; align-items: center; justify-content: center; gap: 5px;
        box-sizing: border-box; height: 28px; padding: 0 10px; border: 0.5px solid var(--dsw-alias-border-l2);
        border-radius: var(--dsw-radius-sm); background: transparent; color: var(--dsw-alias-label-primary);
        font: inherit; font-size: 12px; line-height: 18px; white-space: nowrap; cursor: pointer;
      }
      @media (hover: hover) { .mdwpage-button:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); } }
      .mdwpage-button:disabled { cursor: default; opacity: 0.45; }
      .mdwpage-button[data-tone="error"] {
        border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 40%, transparent);
        color: var(--dsw-alias-state-error-primary);
      }
      .mdwpage-button:focus-visible { outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 1px; }
      .mdwpage-iconbutton { width: 28px; padding: 0; }
      .mdwpage-list { display: flex; flex-direction: column; gap: 10px; margin: 0; padding: 0; list-style: none; }
      .mdwpage-card {
        box-sizing: border-box; padding: 14px 16px; border: 0.5px solid var(--dsw-alias-border-l1);
        border-radius: var(--dsw-radius-lg); background: var(--dsw-alias-bg-layer-2);
      }
      .mdwpage-card[data-over="true"] {
        border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 35%, var(--dsw-alias-border-l1));
        background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 4%, var(--dsw-alias-bg-layer-2));
      }
      .mdwpage-cardtop { display: flex; align-items: baseline; gap: 12px; }
      .mdwpage-issue { display: flex; flex: 1; align-items: baseline; gap: 8px; min-width: 0; color: inherit; text-decoration: none; }
      .mdwpage-issue:hover .mdwpage-name { color: var(--dsw-alias-brand-primary); text-decoration: underline; }
      .mdwpage-issue:focus-visible { outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 2px; border-radius: var(--dsw-radius-sm); }
      .mdwpage-id { flex: none; color: var(--dsw-alias-label-tertiary); font-family: var(--ds-font-family-code); font-size: 11px; line-height: 18px; }
      .mdwpage-name { min-width: 0; overflow: hidden; font-size: 14px; line-height: 22px; font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
      .mdwpage-percent { flex: none; color: var(--dsw-alias-label-secondary); font-size: 18px; font-weight: 600; line-height: 22px; font-variant-numeric: tabular-nums; }
      .mdwpage-percent[data-over="true"] { color: var(--dsw-alias-state-error-primary); }
      .mdwpage-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; margin-top: 5px; color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 16px; }
      .mdwpage-meta > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .mdwpage-meter { display: flex; align-items: center; gap: 14px; margin-top: 10px; }
      .mdwpage-timer { flex: none; color: var(--dsw-alias-label-primary); font-family: var(--ds-font-family-code); font-size: 20px; line-height: 24px; font-variant-numeric: tabular-nums; }
      .mdwpage-card[data-over="true"] .mdwpage-timer { color: var(--dsw-alias-state-error-primary); }
      .mdwpage-timerlabel { margin-inline-start: 6px; color: var(--dsw-alias-label-tertiary); font-family: var(--dsw-font-family); font-size: 11px; font-weight: 400; }
      .mdwpage-bar { flex: 1; height: 6px; overflow: hidden; border-radius: 3px; background: var(--dsw-alias-border-l1); }
      .mdwpage-fill { height: 100%; border-radius: 3px; background: var(--dsw-alias-state-business-primary); }
      .mdwpage-card[data-over="true"] .mdwpage-fill { background: var(--dsw-alias-state-error-primary); }
      .mdwpage-auto { margin-top: 7px; color: var(--dsw-alias-state-warn-primary); font-size: 11px; line-height: 16px; }
      .mdwpage-auto[data-done="true"] { color: var(--dsw-alias-state-success-primary); }
      .mdwpage-notice { display: flex; align-items: flex-start; gap: 8px; margin-bottom: 12px; padding: 10px 12px; border-radius: var(--dsw-radius-md); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, var(--dsw-alias-bg-layer-2)); color: var(--dsw-alias-state-error-primary); font-size: 12px; line-height: 18px; }
      .mdwpage-notice[data-tone="warn"] { background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, var(--dsw-alias-bg-layer-2)); color: var(--dsw-alias-state-warn-primary); }
      .mdwpage-notice > svg { flex: none; margin-top: 2px; }
      .mdwpage-notice > span { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
      .mdwpage-empty { display: flex; align-items: center; gap: 12px; padding: 28px 4px; color: var(--dsw-alias-label-secondary); }
      .mdwpage-empty-mark { display: grid; flex: none; place-items: center; width: 36px; height: 36px; color: var(--dsw-alias-label-tertiary); }
      .mdwpage-empty-title { margin: 0 0 2px; font-size: 15px; line-height: 22px; font-weight: 500; color: var(--dsw-alias-label-primary); }
      .mdwpage-empty-hint { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px; }
      @media (max-width: 760px) {
        .mdwpage-inner { padding-inline: 16px; }
        .mdwpage-head { flex-wrap: wrap; }
        .mdwpage-actions { width: 100%; margin-left: 46px; }
        .mdwpage-sync { display: none; }
        .mdwpage-name { font-size: 13px; }
      }
    `

    function readCollapsed() {
      try { return window.localStorage.getItem(COLLAPSED_KEY) === '1' } catch { return false }
    }

    function writeCollapsed(value) {
      try { window.localStorage.setItem(COLLAPSED_KEY, value ? '1' : '0') } catch { /* storage is optional */ }
    }

    function clockText(ms) {
      const date = new Date(ms)
      if (Number.isNaN(date.getTime())) return ''
      return date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    }

    function durationText(seconds) {
      const total = Math.max(0, Math.floor(seconds))
      const hours = Math.floor(total / 3600)
      const minutes = Math.floor((total % 3600) / 60)
      const rest = total % 60
      return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`
    }

    function statusKey(status) {
      switch (status) {
        case 'in_progress': return 'status.in_progress'
        case 'done': return 'status.done'
        case 'autoDone': return 'status.autoDone'
        default: return 'status.unknown'
      }
    }

    function taskTitle(task, t) {
      if (typeof task.issueTitle === 'string' && task.issueTitle.trim() !== '') return task.issueTitle
      if (typeof task.fallbackTitle === 'string' && task.fallbackTitle.trim() !== '') return task.fallbackTitle
      return t('task.untitled')
    }

    function inProgressStart(issue) {
      if (typeof issue.inProgressAt !== 'string') return null
      const time = Date.parse(issue.inProgressAt)
      return Number.isFinite(time) ? time : null
    }

    const SHANGHAI_OFFSET_MS = 8 * 60 * 60 * 1000
    const DAY_MS = 24 * 60 * 60 * 1000
    const WORK_WINDOWS = [
      [8.5 * 60 * 60 * 1000, 12 * 60 * 60 * 1000],
      [13 * 60 * 60 * 1000, 17.5 * 60 * 60 * 1000],
    ]

    function businessSecondsBetween(startMs, endMs) {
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

    function estimatedHoursOf(issue) {
      const hours = Number(issue.estimatedHours)
      return Number.isFinite(hours) && hours > 0 ? hours : null
    }

    /**
     * Accumulate one row: the intervals the Host already closed plus the
     * interval that is open right now, which keeps ticking locally.
     */
    function workStats(task, nowMs) {
      const start = inProgressStart(task)
      const previous = Number(task.workedBeforeSeconds)
      const previousSeconds = Number.isFinite(previous) && previous > 0 ? previous : 0
      const liveSeconds = start === null ? null : businessSecondsBetween(start, nowMs)
      const worked = start === null
        ? previousSeconds > 0 ? previousSeconds : null
        : previousSeconds + liveSeconds
      const estimated = estimatedHoursOf(task)
      const ratio = estimated === null || worked === null ? null : worked / (estimated * 3600)
      const autoDone = task.autoDone === true
      const segments = Number(task.inProgressSegments)
      return {
        start,
        worked,
        previousSeconds,
        segments: Number.isFinite(segments) && segments > 0 ? segments : 1,
        estimated,
        ratio,
        percent: ratio === null ? null : Math.round(ratio * 100),
        over85: ratio !== null && ratio > 0.85,
        over95: ratio !== null && ratio > 0.95,
        autoDone,
        status: autoDone ? 'autoDone' : typeof task.status === 'string' ? task.status : 'unknown',
        duration: worked === null ? '—' : durationText(worked),
      }
    }

    /** One phrase that explains a total spread over several in-progress rounds. */
    function segmentNoteOf(stats, t) {
      return stats.segments > 1 ? t('history.segments', { count: String(stats.segments) }) : ''
    }

    function StopwatchGlyph({ size = 18 }) {
      return h('svg', {
        viewBox: '0 0 20 20', width: size, height: size, fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true,
      },
        h('circle', { cx: 10, cy: 11, r: 6.25 }),
        h('path', { d: 'M10 7.5v3.7l2.4 1.4' }),
        h('path', { d: 'M8.1 2.7h3.8' }),
        h('path', { d: 'M10 4.7v1.5' }),
      )
    }

    function ChevronGlyph() {
      return h('svg', {
        viewBox: '0 0 16 16', width: 14, height: 14, fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true,
      }, h('path', { d: 'm4 6 4 4 4-4' }))
    }

    function RefreshGlyph() {
      return h('svg', {
        viewBox: '0 0 16 16', width: 14, height: 14, fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true,
      },
        h('path', { d: 'M13 8a5 5 0 1 1-1.5-3.55' }),
        h('path', { d: 'M13 2.8v3.2H9.8' }),
      )
    }

    function ListGlyph() {
      return h('svg', {
        viewBox: '0 0 16 16', width: 14, height: 14, fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round',
        'aria-hidden': true,
      },
        h('path', { d: 'M3 4h10M3 8h10M3 12h10' }),
      )
    }

    function WarningGlyph() {
      return h('svg', {
        viewBox: '0 0 16 16', width: 14, height: 14, fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true,
      },
        h('path', { d: 'M8 2.2 14 13H2L8 2.2Z' }),
        h('path', { d: 'M8 6.1v3.2' }),
        h('path', { d: 'M8 11.4h.01' }),
      )
    }

    function KeyGlyph() {
      return h('svg', {
        viewBox: '0 0 16 16', width: 14, height: 14, fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true,
      },
        h('circle', { cx: 4.9, cy: 11.1, r: 2.6 }),
        h('path', { d: 'M6.8 9.2 12.5 3.5' }),
        h('path', { d: 'M9.9 6.1 11.7 7.9' }),
        h('path', { d: 'M11.7 4.3 13.5 6.1' }),
      )
    }

    /** Validate the token state the Host sends in `meta.token`. */
    function readTokenStatus(value) {
      if (value === null || typeof value !== 'object') return null
      const source = value.source === 'stored' || value.source === 'config' || value.source === 'env'
        ? value.source
        : 'none'
      return {
        configured: value.configured === true,
        source,
        masked: typeof value.masked === 'string' ? value.masked : '',
        writable: value.writable === true,
        fallback: value.fallback === 'config' || value.fallback === 'env' ? value.fallback : null,
      }
    }

    function messageOf(error) {
      if (error instanceof Error && error.message !== '') return error.message
      return String(error)
    }

    function tokenSourceLabel(t, source) {
      switch (source) {
        case 'stored': return t('token.status.stored')
        case 'config': return t('token.status.config')
        case 'env': return t('token.status.env')
        default: return t('token.status.none')
      }
    }

    function tokenFailureText(t, error) {
      const code = typeof error?.code === 'string' ? error.code : ''
      if (code === 'mdw/token-empty') return t('token.empty')
      if (code === 'mdw/token-unwritable') return t('token.unavailable')
      if (code === 'mdw/token-invalid') return t('token.invalid')
      if (code === 'mdw/transport') return `${t('error.network')} · ${messageOf(error)}`
      const status = typeof error?.status === 'number' ? error.status : null
      if (status === 401 || status === 403) return t('token.invalid')
      if (status === 501) return t('token.unavailable')
      if (status === 502 || status === 504) return `${t('error.network')} · ${messageOf(error)}`
      return messageOf(error)
    }

    /**
     * Own one token editor: open state, the pasted value, the write in flight,
     * and the last feedback message.
     */
    function useMdwToken({ t, status, refresh }) {
      const [open, setOpen] = React.useState(false)
      const [value, setValue] = React.useState('')
      const [saving, setSaving] = React.useState(false)
      const [message, setMessage] = React.useState(null)
      const [focusAt, setFocusAt] = React.useState(0)
      const aliveRef = React.useRef(true)
      const returnFocusRef = React.useRef(null)

      React.useEffect(() => () => { aliveRef.current = false }, [])

      const openEditor = React.useCallback(() => {
        returnFocusRef.current = document.activeElement
        setMessage(null)
        setOpen(true)
        setFocusAt(Date.now())
      }, [])

      const closeEditor = React.useCallback(() => {
        setOpen(false)
        setMessage(null)
        const target = returnFocusRef.current
        returnFocusRef.current = null
        if (target !== null && target !== undefined && target.isConnected === true && typeof target.focus === 'function') {
          target.focus()
        }
      }, [])

      React.useEffect(() => {
        if (!open) return undefined
        const onKeyDown = (event) => {
          if (event.key !== 'Escape') return
          event.preventDefault()
          event.stopPropagation()
          closeEditor()
        }
        document.addEventListener('keydown', onKeyDown)
        return () => document.removeEventListener('keydown', onKeyDown)
      }, [open, closeEditor])

      const send = React.useCallback(async (body) => {
        const response = await fetch('/api/mdw-timers', {
          method: 'POST',
          headers: { accept: 'application/json', 'content-type': 'application/json' },
          cache: 'no-store',
          credentials: 'same-origin',
          body: JSON.stringify(body),
        })
        const payload = await response.json().catch(() => null)
        if (!response.ok) {
          const failure = new Error(
            payload !== null && typeof payload === 'object' && typeof payload.error?.message === 'string'
              ? payload.error.message
              : `HTTP ${String(response.status)}`,
          )
          failure.status = response.status
          failure.code = payload?.error?.code
          throw failure
        }
        return payload
      }, [])

      const submit = React.useCallback(async (event) => {
        event.preventDefault()
        const token = value.trim()
        if (token === '') {
          setMessage({ tone: 'error', text: t('token.empty') })
          return
        }
        setSaving(true)
        setMessage(null)
        try {
          const payload = await send({ token })
          if (!aliveRef.current) return
          setValue('')
          setMessage({
            tone: 'success',
            text: typeof payload?.account === 'string' && payload.account !== ''
              ? t('token.saved', { account: payload.account })
              : t('token.savedNoAccount'),
          })
          refresh()
        } catch (error) {
          if (!aliveRef.current) return
          setMessage({ tone: 'error', text: tokenFailureText(t, error) })
          refresh()
        } finally {
          if (aliveRef.current) setSaving(false)
        }
      }, [refresh, send, t, value])

      const clearStored = React.useCallback(async () => {
        setSaving(true)
        setMessage(null)
        try {
          const payload = await send({ clearToken: true })
          if (!aliveRef.current) return
          const next = readTokenStatus(payload?.token)
          setMessage({
            tone: 'success',
            text: next === null || next.source === 'none'
              ? t('token.cleared')
              : t('token.clearedReveal', { source: tokenSourceLabel(t, next.source) }),
          })
          refresh()
        } catch (error) {
          if (!aliveRef.current) return
          setMessage({ tone: 'error', text: tokenFailureText(t, error) })
          refresh()
        } finally {
          if (aliveRef.current) setSaving(false)
        }
      }, [refresh, send, t])

      const statusText = status === null
        ? t('token.statusUnknown')
        : status.source === 'none'
          ? t('token.status.none')
          : t('token.status', { source: tokenSourceLabel(t, status.source) })
      const canClear = status !== null && status.source === 'stored'
      const clearHint = canClear
        ? status.fallback === null
          ? t('token.clearNone')
          : t('token.clearReveal', { source: tokenSourceLabel(t, status.fallback) })
        : ''

      return {
        open,
        openEditor,
        closeEditor,
        submit,
        clearStored,
        value,
        setValue,
        saving,
        message,
        focusAt,
        statusText,
        maskedText: status === null ? '' : status.masked,
        canClear,
        clearHint,
        writable: status === null || status.writable,
      }
    }

    /** The token editor, rendered inline in the composer dock or on the page. */
    function MdwTokenPanel({ t, token, variant, mdwUrl }) {
      const inputRef = React.useRef(null)
      const [reveal, setReveal] = React.useState(false)
      const [confirmClear, setConfirmClear] = React.useState(false)
      React.useEffect(() => {
        if (inputRef.current !== null) inputRef.current.focus()
      }, [token.focusAt])
      React.useEffect(() => {
        if (token.value === '') setReveal(false)
      }, [token.value])
      const message = token.message
      const showClear = token.canClear && (message === null || message.tone === 'error')
      const editable = !token.saving && token.writable === true
      return h('form', {
        className: variant === 'page' ? 'mdw-token mdw-token--page' : 'mdw-token mdw-token--dock',
        onSubmit: token.submit,
        'aria-label': t('token.title'),
        noValidate: true,
      },
        h('div', { className: 'mdw-token-head' },
          h('span', { className: 'mdw-token-icon' }, h(KeyGlyph)),
          h('span', { className: 'mdw-token-title' }, t('token.title')),
          h('span', {
            className: 'mdw-token-state',
            title: token.maskedText === '' ? token.statusText : `${token.statusText} · ${token.maskedText}`,
          },
          token.statusText,
          token.maskedText === '' ? null : ' · ',
          token.maskedText === '' ? null : h('span', { className: 'mdw-token-mask' }, token.maskedText),
          ),
        ),
        h('div', { className: 'mdw-token-field' },
          h('input', {
            ref: inputRef,
            className: 'mdw-token-input',
            type: reveal ? 'text' : 'password',
            value: token.value,
            placeholder: t('token.placeholder'),
            autoComplete: 'off',
            autoCapitalize: 'off',
            autoCorrect: 'off',
            spellCheck: false,
            disabled: !editable,
            'aria-label': t('token.label'),
            onChange: event => token.setValue(event.target.value),
          }),
          h('button', {
            type: 'button',
            className: 'mdw-token-reveal',
            onClick: () => setReveal(previous => !previous),
            disabled: !editable,
            'aria-pressed': reveal,
            title: reveal ? t('token.hide') : t('token.reveal'),
          }, reveal ? t('token.hide') : t('token.reveal')),
        ),
        token.writable ? null : h('div', { className: 'mdw-token-note', 'data-tone': 'error' }, t('token.unavailable')),
        h('div', {
          className: 'mdw-token-message',
          'data-tone': message === null ? undefined : message.tone,
          role: 'status',
          'aria-live': 'polite',
        }, message === null ? '' : message.text),
        h('div', { className: 'mdw-token-actions' },
          h('button', {
            type: 'submit',
            className: 'mdw-token-primary',
            disabled: !editable || token.value.trim() === '',
          }, token.saving ? t('token.saving') : t('token.save')),
          h('button', {
            type: 'button',
            className: 'mdw-token-secondary',
            onClick: token.closeEditor,
          }, message !== null && message.tone === 'success' ? t('token.close') : t('token.cancel')),
          showClear ? h('button', {
            type: 'button',
            className: 'mdw-token-secondary mdw-token-clear',
            'data-confirm': confirmClear ? 'true' : 'false',
            onClick: () => {
              if (confirmClear) token.clearStored()
              else setConfirmClear(true)
            },
            disabled: token.saving,
          }, confirmClear ? t('token.clearConfirm') : t('token.clear')) : null,
        ),
        showClear
          ? h('div', {
            className: 'mdw-token-note',
            'data-tone': confirmClear ? 'error' : undefined,
          }, confirmClear ? t('token.clearConfirmHint') : token.clearHint)
          : null,
        h('div', { className: 'mdw-token-note' },
          t('token.help'),
          mdwUrl === '' || mdwUrl === undefined ? null : ' · ',
          mdwUrl === '' || mdwUrl === undefined ? null : h('a', {
            className: 'mdw-token-link',
            href: mdwUrl,
            target: '_blank',
            rel: 'noreferrer',
          }, t('openMdw')),
        ),
      )
    }

    function useMdwWork() {
      const [state, setState] = React.useState({
        phase: 'loading',
        tasks: [],
        warnings: [],
        error: null,
        updatedAt: null,
        serverOffset: 0,
        mdwUrl: '',
        token: null,
      })
      const [refreshSeconds, setRefreshSeconds] = React.useState(10)
      const [refreshing, setRefreshing] = React.useState(false)
      const [now, setNow] = React.useState(() => Date.now())
      const inFlightRef = React.useRef(null)
      const abortRef = React.useRef(null)
      const aliveRef = React.useRef(true)

      const load = React.useCallback(async (force) => {
        if (inFlightRef.current !== null) {
          if (!force) return inFlightRef.current.promise
          inFlightRef.current.controller.abort()
          inFlightRef.current = null
        }
        const controller = new AbortController()
        const request = { controller, promise: null, manual: force === true }
        abortRef.current = controller
        inFlightRef.current = request
        if (request.manual) setRefreshing(true)
        const promise = (async () => {
          try {
            const response = await fetch(`/api/mdw-timers${force ? '?refresh=1' : ''}`, {
              method: 'GET',
              headers: { accept: 'application/json' },
              cache: 'no-store',
              credentials: 'same-origin',
              signal: controller.signal,
            })
            const body = await response.json().catch(() => null)
            if (!response.ok) {
              const message = body !== null && typeof body === 'object' && typeof body.error?.message === 'string'
                ? body.error.message
                : `HTTP ${String(response.status)}`
              const failure = new Error(message)
              failure.code = body?.error?.code ?? 'mdw/http'
              failure.status = response.status
              failure.meta = body !== null && typeof body === 'object' ? body.meta ?? null : null
              throw failure
            }
            const rawRows = body !== null && typeof body === 'object' && Array.isArray(body.issues)
              ? body.issues
              : body !== null && typeof body === 'object' && Array.isArray(body.tasks) ? body.tasks : null
            if (rawRows === null) {
              throw new Error('MDW returned an invalid snapshot')
            }
            if (!aliveRef.current) return
            const serverTime = typeof body.serverTime === 'string' ? Date.parse(body.serverTime) : Number.NaN
            const offset = Number.isFinite(serverTime) ? serverTime - Date.now() : 0
            const seconds = Number(body.meta?.refreshSeconds)
            const tasks = rawRows.filter(task => (
              task !== null && typeof task === 'object' && typeof task.id === 'string'
            ))
            setState(previous => ({
              phase: 'ready',
              tasks,
              warnings: Array.isArray(body.warnings) ? body.warnings.filter(item => typeof item === 'string') : [],
              error: null,
              updatedAt: Date.now(),
              serverOffset: offset,
              mdwUrl: typeof body.meta?.mdwUrl === 'string' ? body.meta.mdwUrl : '',
              token: readTokenStatus(body.meta?.token) ?? previous.token,
            }))
            if (Number.isFinite(seconds) && seconds >= 5 && seconds <= 120) setRefreshSeconds(Math.round(seconds))
          } catch (error) {
            if (controller.signal.aborted || !aliveRef.current) return
            const message = error instanceof Error ? error.message : String(error)
            setState(previous => ({
              ...previous,
              phase: previous.tasks.length === 0 ? 'error' : 'stale',
              token: readTokenStatus(error?.meta?.token) ?? previous.token,
              error: {
                message,
                code: typeof error?.code === 'string' ? error.code : 'mdw/failed',
                status: typeof error?.status === 'number' ? error.status : null,
              },
            }))
          } finally {
            if (abortRef.current === controller) abortRef.current = null
            if (inFlightRef.current === request) inFlightRef.current = null
            if (request.manual && aliveRef.current && inFlightRef.current === null) setRefreshing(false)
          }
        })()
        request.promise = promise
        return promise
      }, [])

      React.useEffect(() => {
        aliveRef.current = true
        const tick = () => {
          if (document.visibilityState !== 'hidden') void load(false)
        }
        tick()
        const interval = window.setInterval(tick, refreshSeconds * 1000)
        const onVisibility = () => {
          if (document.visibilityState === 'visible') void load(false)
        }
        document.addEventListener('visibilitychange', onVisibility)
        return () => {
          aliveRef.current = false
          window.clearInterval(interval)
          document.removeEventListener('visibilitychange', onVisibility)
          abortRef.current?.abort()
        }
      }, [load, refreshSeconds])

      React.useEffect(() => {
        const interval = window.setInterval(() => setNow(Date.now()), 1000)
        return () => { window.clearInterval(interval) }
      }, [])

      const refresh = React.useCallback(() => { void load(true) }, [load])
      return { state, refreshSeconds, refreshing, now, refresh }
    }

    function MdwTimers({ t, openWorkPage }) {
      const { state, refreshSeconds, refreshing, now, refresh } = useMdwWork()
      const [collapsed, setCollapsed] = React.useState(readCollapsed)
      const panelId = React.useId()
      const token = useMdwToken({ t, status: state.token, refresh })

      const toggleCollapsed = () => {
        setCollapsed(previous => {
          const next = !previous
          writeCollapsed(next)
          return next
        })
      }

      const openTokenEditor = () => {
        if (collapsed) {
          setCollapsed(false)
          writeCollapsed(false)
        }
        token.openEditor()
      }

      const tasks = state.tasks
      const inProgressCount = tasks.filter(task => task.autoDone !== true && task.status === 'in_progress').length
      const nowMs = (state.phase === 'stale' && state.updatedAt !== null ? state.updatedAt : now) + state.serverOffset
      const syncTime = state.updatedAt === null ? '' : clockText(state.updatedAt)
      const syncLabel = refreshing
        ? t('sync.refreshing')
        : state.updatedAt === null
          ? (state.error === null ? t('sync.waiting') : t('error.short'))
          : t('sync.updated', { time: syncTime })
      const syncTone = state.phase === 'error' || state.phase === 'stale'
        ? (state.phase === 'error' ? 'error' : 'stale')
        : 'ok'
      const errorMessage = state.error === null ? '' : state.error.message
      const tokenError = state.error !== null && (state.error.code === 'mdw/no-token' || state.error.status === 401)
      const networkError = state.error !== null && (state.error.status === 502 || state.error.status === 504)
      const errorDetail = tokenError
        ? t('error.token')
        : networkError ? `${t('error.network')} · ${errorMessage}` : errorMessage
      const alertText = state.error !== null
        ? (state.phase === 'error' ? t('error.short') : t('error.staleShort'))
        : state.warnings.length > 0
          ? t('warning.partial', { count: state.warnings.length })
          : null
      const alertTone = state.phase === 'error' ? 'error' : 'stale'
      const alertTitle = state.error !== null
        ? errorDetail
        : state.warnings.length > 0 ? state.warnings.join('\n') : ''
      const countLabel = t('header.count', { count: inProgressCount })
      const headerAria = `${collapsed ? t('header.expand') : t('header.collapse')} · ${countLabel}${
        alertText === null ? '' : ` · ${alertText}`}`
      const showBadge = inProgressCount > 0 || state.phase === 'ready' || state.phase === 'stale'

      const rows = tasks.map((task) => {
        const stats = workStats(task, nowMs)
        const worked = stats.worked
        const duration = stats.duration
        const estimated = stats.estimated
        const percent = stats.percent
        const over85 = stats.over85
        const over95 = stats.over95
        const autoDone = stats.autoDone
        const status = stats.status
        const estimateText = estimated === null ? null : t('estimate.label', {
          hours: Number.isInteger(estimated) ? String(estimated) : estimated.toFixed(1),
        })
        const timeAria = worked === null
          ? t('time.unknown')
          : percent === null
            ? t('time.ariaWork', { duration })
            : t('progress.aria', { duration, hours: String(estimated), percent: String(percent) })
        const segmentNote = segmentNoteOf(stats, t)
        const timeTitle = segmentNote === '' ? timeAria : `${timeAria} · ${segmentNote}`
        const autoNote = autoDone
          ? t('autoDone.done')
          : task.autoDoneSkipped ? t('autoDone.skipped') : task.autoDoneError ? t('autoDone.failed') : ''
        const label = taskTitle(task, t)
        const identifier = typeof task.issueIdentifier === 'string' ? task.issueIdentifier : ''
        const workspaceName = typeof task.workspaceName === 'string' ? task.workspaceName : ''
        const inner = [
          identifier === '' ? null : h('span', { key: 'id', className: 'mdwtt-id' }, identifier),
          h('span', { key: 'name', className: 'mdwtt-name' }, label),
        ]
        const hasLink = typeof task.url === 'string' && task.url !== ''
        const linkName = identifier === '' ? label : identifier
        const rowChildren = [
          h('span', { key: 'dot', className: 'mdwtt-dot', 'aria-hidden': true }),
          h('span', { key: 'title', className: 'mdwtt-link' }, inner),
          workspaceName === '' ? null : h('span', {
            key: 'workspace',
            className: 'mdwtt-workspace',
            title: t('workspaceTitle', { name: workspaceName }),
          }, workspaceName),
          h('span', { key: 'status', className: 'mdwtt-status' }, t(statusKey(status))),
          estimateText === null || percent === null ? null : h('span', {
            key: 'progress',
            className: 'mdwtt-progress',
            'data-over': over85 ? 'true' : 'false',
            'data-over95': over95 ? 'true' : 'false',
            title: autoNote === '' ? timeTitle : `${timeTitle} · ${autoNote}`,
          },
          t('progress.label', { percent: String(percent) }),
          h('span', { className: 'mdwtt-progress-sub' }, ` · ${estimateText}`),
          ),
          h('span', { key: 'clock', className: 'mdwtt-clock', title: timeTitle },
            h('span', { className: 'mdwtt-time', 'aria-label': timeTitle }, duration),
          ),
          hasLink ? h('span', { key: 'ext', className: 'mdwtt-ext', 'aria-hidden': true }, '↗') : null,
        ]
        const row = hasLink
          ? h('a', {
            className: 'mdwtt-row',
            'data-status': status,
            'data-over': over85 ? 'true' : 'false',
            'data-over95': over95 ? 'true' : 'false',
            href: task.url,
            target: '_blank',
            rel: 'noreferrer',
            title: t('openIssue', { identifier: linkName }),
            'aria-label': `${label} — ${t('openIssue', { identifier: linkName })}`,
          }, rowChildren)
          : h('div', {
            className: 'mdwtt-row',
            'data-status': status,
            'data-over': over85 ? 'true' : 'false',
            'data-over95': over95 ? 'true' : 'false',
          }, rowChildren)
        return h('li', {
          key: task.id,
          className: 'mdwtt-rowitem',
          'data-status': status,
          'data-over': over85 ? 'true' : 'false',
        }, row)
      })

      const showEmpty = state.phase === 'ready' && tasks.length === 0
      const showError = state.phase === 'error'
      const showLoading = state.phase === 'loading'
      const sidebar = []

      if (state.error !== null && tasks.length > 0) {
        sidebar.push(h('div', { key: 'notice', className: 'mdwtt-notice', role: 'status', 'data-wrap': 'true' },
          h('span', { className: 'mdwtt-notice-icon' }, h(WarningGlyph)),
          h('span', { className: 'mdwtt-notice-text', title: errorDetail },
            h('strong', null, t('error.stale')),
            ' · ', errorDetail,
          ),
          tokenError ? h('button', {
            type: 'button', className: 'mdwtt-retry', 'data-token': 'true',
            onClick: openTokenEditor,
          }, t('action.token')) : null,
          h('button', {
            type: 'button', className: 'mdwtt-retry',
            onClick: refresh,
            disabled: refreshing,
          }, t('action.retry')),
        ))
      }
      if (state.warnings.length > 0) {
        sidebar.push(h('div', {
          key: 'warning', className: 'mdwtt-warning',
          title: state.warnings.join('\n'),
        }, t('warning.partial', { count: state.warnings.length })))
      }

      let content
      if (showLoading && tasks.length === 0) {
        content = h('div', { key: 'loading', className: 'mdwtt-empty', role: 'status' },
          h('span', { className: 'mdwtt-empty-mark' }, h(StopwatchGlyph, { size: 18 })),
          h('span', { className: 'mdwtt-empty-text' },
            h('span', { className: 'mdwtt-empty-title' }, t('loading')),
          ),
        )
      } else if (showError && tasks.length === 0) {
        content = h('div', { key: 'error', className: 'mdwtt-notice', role: 'alert', 'data-wrap': 'true' },
          h('span', { className: 'mdwtt-notice-icon' }, h(WarningGlyph)),
          h('span', { className: 'mdwtt-notice-text', title: errorDetail },
            h('strong', null, t('error.title')),
            ' · ', errorDetail,
          ),
          tokenError ? h('button', {
            type: 'button', className: 'mdwtt-retry', 'data-token': 'true',
            onClick: openTokenEditor,
          }, t('action.token')) : null,
          h('button', {
            type: 'button', className: 'mdwtt-retry',
            onClick: refresh,
            disabled: refreshing,
          }, t('action.retry')),
        )
      } else if (showEmpty) {
        content = h('div', { key: 'empty', className: 'mdwtt-empty', role: 'status' },
          h('span', { className: 'mdwtt-empty-mark' }, h(StopwatchGlyph, { size: 18 })),
          h('span', { className: 'mdwtt-empty-text' },
            h('span', { className: 'mdwtt-empty-title' }, t('empty.title')),
            h('span', { className: 'mdwtt-empty-hint' }, t('empty.hint', {
              seconds: refreshSeconds,
              time: syncTime === '' ? '—' : syncTime,
            })),
            state.mdwUrl === '' ? null : h('a', {
              className: 'mdwtt-open', href: state.mdwUrl, target: '_blank', rel: 'noreferrer',
            }, t('openMdw')),
          ),
        )
      } else {
        content = h('ul', { key: 'list', className: 'mdwtt-list' }, rows)
      }

      return h(React.Fragment, null,
        h('style', { key: 'css' }, CSS),
        h('section', {
          className: 'mdwtt-root',
          'aria-label': t('title'),
          'data-stale': state.phase === 'stale' ? 'true' : 'false',
        },
          h('div', { className: 'mdwtt-head' },
            h('button', {
              type: 'button',
              className: 'mdwtt-toggle',
              'aria-expanded': !collapsed,
              'aria-controls': panelId,
              'aria-label': headerAria,
              onClick: toggleCollapsed,
            },
            h('span', { className: 'mdwtt-mark' }, h(StopwatchGlyph, { size: 18 })),
            h('span', { className: 'mdwtt-title' }, t('title')),
            showBadge ? h('span', { className: 'mdwtt-badge' }, String(inProgressCount)) : null,
            h('span', { className: 'mdwtt-chevron' }, h(ChevronGlyph)),
            ),
            h('div', { className: 'mdwtt-actions' },
              alertText === null ? null : h('span', {
                className: 'mdwtt-alert',
                'data-tone': alertTone,
                title: alertTitle,
              }, h(WarningGlyph), h('span', null, alertText)),
              h('span', {
                className: 'mdwtt-sync',
                'data-tone': syncTone,
                title: state.error === null ? t('sync.every', { seconds: refreshSeconds }) : errorDetail,
              },
              syncLabel,
              ),
              openWorkPage === undefined ? null : h('button', {
                type: 'button',
                className: 'mdwtt-iconbtn',
                onClick: openWorkPage,
                'aria-label': t('action.openPage'),
                title: t('action.openPage'),
              }, h(ListGlyph)),
              h('button', {
                type: 'button',
                className: 'mdwtt-iconbtn',
                onClick: token.open ? token.closeEditor : openTokenEditor,
                'aria-label': t('action.token'),
                'aria-expanded': token.open,
                'data-active': token.open ? 'true' : 'false',
                'data-tone': tokenError ? 'error' : undefined,
                title: tokenError ? `${t('action.token')} · ${t('error.short')}` : t('action.token'),
              }, h(KeyGlyph)),
              h('button', {
                type: 'button',
                className: 'mdwtt-iconbtn',
                onClick: refresh,
                disabled: refreshing,
                'aria-label': refreshing ? t('sync.refreshing') : t('action.refresh'),
                title: refreshing ? t('sync.refreshing') : t('action.refresh'),
                'aria-busy': refreshing,
                'data-busy': refreshing ? 'true' : 'false',
              }, h(RefreshGlyph)),
            ),
          ),
          h('div', { className: 'mdwtt-body', id: panelId, hidden: collapsed },
            token.open ? h(MdwTokenPanel, { key: 'token', t, token, variant: 'dock', mdwUrl: state.mdwUrl }) : null,
            tasks.length === 0
              ? [content, ...sidebar]
              : [h('ul', { key: 'list', className: 'mdwtt-list' }, rows), ...sidebar],
          ),
        ),
      )
    }

    function MdwSidebarIcon({ size = 16, active }) {
      return h('span', {
        style: {
          display: 'grid',
          placeItems: 'center',
          color: active ? 'var(--dsw-alias-brand-primary)' : 'currentColor',
        },
      }, h(StopwatchGlyph, { size }))
    }

    function MdwPage({ t, openConversation }) {
      const { state, refreshSeconds, refreshing, now, refresh } = useMdwWork()
      const token = useMdwToken({ t, status: state.token, refresh })
      const tasks = state.tasks
      const inProgressCount = tasks.filter(task => task.autoDone !== true && task.status === 'in_progress').length
      const nowMs = (state.phase === 'stale' && state.updatedAt !== null ? state.updatedAt : now) + state.serverOffset
      const syncTime = state.updatedAt === null ? '' : clockText(state.updatedAt)
      const syncLabel = refreshing
        ? t('sync.refreshing')
        : state.updatedAt === null
          ? (state.error === null ? t('sync.waiting') : t('error.short'))
          : t('sync.updated', { time: syncTime })
      const syncTone = state.phase === 'error' || state.phase === 'stale'
        ? (state.phase === 'error' ? 'error' : 'stale')
        : 'ok'
      const errorMessage = state.error === null ? '' : state.error.message
      const tokenError = state.error !== null && (state.error.code === 'mdw/no-token' || state.error.status === 401)
      const networkError = state.error !== null && (state.error.status === 502 || state.error.status === 504)
      const errorDetail = tokenError
        ? t('error.token')
        : networkError ? `${t('error.network')} · ${errorMessage}` : errorMessage
      const cards = tasks.map((task) => {
        const stats = workStats(task, nowMs)
        const label = taskTitle(task, t)
        const identifier = typeof task.issueIdentifier === 'string' ? task.issueIdentifier : ''
        const workspaceName = typeof task.workspaceName === 'string' ? task.workspaceName : ''
        const linkName = identifier === '' ? label : identifier
        const autoNote = stats.autoDone
          ? t('autoDone.done')
          : task.autoDoneSkipped ? t('autoDone.skipped') : task.autoDoneError ? t('autoDone.failed') : ''
        const note = autoNote !== ''
          ? autoNote
          : stats.over95 ? t('page.over95') : stats.over85 ? t('page.over85') : ''
        const progress = stats.percent === null
          ? null
          : Math.min(100, Math.max(0, stats.percent))
        const timeAria = stats.worked === null
          ? t('time.unknown')
          : stats.percent === null
            ? t('time.ariaWork', { duration: stats.duration })
            : t('progress.aria', {
              duration: stats.duration,
              hours: String(stats.estimated),
              percent: String(stats.percent),
            })
        const segmentNote = segmentNoteOf(stats, t)
        const estimate = stats.estimated === null ? null : t('page.estimate', {
          hours: Number.isInteger(stats.estimated) ? String(stats.estimated) : stats.estimated.toFixed(1),
        })
        return h('li', {
          key: task.id,
          className: 'mdwpage-card',
          'data-status': stats.status,
          'data-over': stats.over85 ? 'true' : 'false',
        },
        h('div', { className: 'mdwpage-cardtop' },
          h('a', {
            className: 'mdwpage-issue',
            href: task.url,
            target: '_blank',
            rel: 'noreferrer',
            title: t('openIssue', { identifier: linkName }),
          },
          identifier === '' ? null : h('span', { className: 'mdwpage-id' }, identifier),
          h('span', { className: 'mdwpage-name' }, label),
          ),
          stats.percent === null ? null : h('span', {
            className: 'mdwpage-percent',
            'data-over': stats.over85 ? 'true' : 'false',
          }, t('page.progress', { percent: String(stats.percent) })),
        ),
        h('div', { className: 'mdwpage-meta' },
          workspaceName === '' ? null : h('span', { title: t('workspaceTitle', { name: workspaceName }) }, workspaceName),
          estimate === null ? null : h('span', null, estimate),
          h('span', null, t(statusKey(stats.status))),
          segmentNote === '' ? null : h('span', { title: t('history.segmentsHint') }, segmentNote),
        ),
        h('div', { className: 'mdwpage-meter' },
          h('span', {
            className: 'mdwpage-timer',
            'aria-label': segmentNote === '' ? timeAria : `${timeAria} · ${segmentNote}`,
            title: stats.start === null ? undefined : timeAria,
          },
            stats.duration,
            h('span', { className: 'mdwpage-timerlabel' }, t('page.worked')),
          ),
          progress === null ? null : h('div', {
            className: 'mdwpage-bar',
            role: 'progressbar',
            'aria-valuemin': 0,
            'aria-valuemax': 100,
            'aria-valuenow': stats.percent,
            'aria-label': timeAria,
          }, h('div', { className: 'mdwpage-fill', style: { width: `${progress}%` } })),
        ),
        note === '' ? null : h('div', {
          className: 'mdwpage-auto',
          'data-done': stats.autoDone ? 'true' : 'false',
        }, note),
        )
      })
      const emptyTitle = state.phase === 'loading'
        ? t('loading')
        : state.phase === 'error' ? t('error.title') : t('empty.title')
      const emptyHint = state.phase === 'error'
        ? errorDetail
        : t('empty.hint', { seconds: refreshSeconds, time: syncTime === '' ? '—' : syncTime })
      return h(React.Fragment, null,
        h('style', { key: 'css' }, CSS),
        h('div', { key: 'page', className: 'mdwpage' },
          h('div', { className: 'mdwpage-inner' },
          h('header', { className: 'mdwpage-head' },
            h('span', { className: 'mdwpage-mark' }, h(StopwatchGlyph, { size: 26 })),
            h('div', { className: 'mdwpage-titles' },
              h('h1', { className: 'mdwpage-title' }, t('title')),
              h('p', { className: 'mdwpage-subtitle' },
                `${t('page.subtitle')} · ${t('page.total', { count: inProgressCount })}`,
              ),
            ),
            h('div', { className: 'mdwpage-actions' },
              h('span', {
                className: 'mdwpage-sync',
                'data-tone': syncTone,
                title: state.error === null ? t('sync.every', { seconds: refreshSeconds }) : errorDetail,
              }, syncLabel),
              h('button', {
                type: 'button',
                className: 'mdwpage-button',
                onClick: token.open ? token.closeEditor : token.openEditor,
                'aria-expanded': token.open,
                'data-tone': tokenError ? 'error' : undefined,
                title: tokenError ? `${t('action.token')} · ${t('error.short')}` : t('action.token'),
              }, h(KeyGlyph), t('action.token')),
              h('button', {
                type: 'button',
                className: 'mdwpage-button mdwpage-iconbutton',
                onClick: refresh,
                disabled: refreshing,
                'aria-label': refreshing ? t('sync.refreshing') : t('action.refresh'),
                title: refreshing ? t('sync.refreshing') : t('action.refresh'),
              }, h(RefreshGlyph)),
              h('button', {
                type: 'button',
                className: 'mdwpage-button',
                onClick: openConversation,
              }, t('action.back')),
            ),
          ),
          token.open ? h(MdwTokenPanel, { key: 'token', t, token, variant: 'page', mdwUrl: state.mdwUrl }) : null,
          state.error === null ? null : h('div', { className: 'mdwpage-notice' },
            h(WarningGlyph),
            h('span', null, errorDetail),
            tokenError ? h('button', {
              type: 'button',
              className: 'mdwpage-button',
              onClick: token.openEditor,
            }, t('action.token')) : null,
          ),
          state.warnings.length === 0 ? null : h('div', { className: 'mdwpage-notice', 'data-tone': 'warn' },
            h(WarningGlyph),
            h('span', null, state.warnings.join(' · ')),
          ),
          cards.length === 0
            ? h('div', { className: 'mdwpage-empty' },
              h('span', { className: 'mdwpage-empty-mark' }, h(StopwatchGlyph, { size: 34 })),
              h('div', null,
                h('h2', { className: 'mdwpage-empty-title' }, emptyTitle),
                h('p', { className: 'mdwpage-empty-hint' }, emptyHint),
              ),
            )
            : h('ul', { className: 'mdwpage-list' }, cards),
          ),
        ),
      )
    }

    return {
      inject: ['slots', 'locale', 'layout'],
      apply(ctx) {
        const t = ctx.locale.bind(NS)
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'mdw-task-timers: dictionaries')
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: 'mdw-work',
          locale: NS,
          inject: () => ({
            openConversation: () => ctx.layout.selectPanel(null),
          }),
        }, MdwPage))
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: 'mdw-work',
          order: 140,
          label: () => t('nav.label'),
        }, MdwSidebarIcon))
        ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({
          name: 'conversation.input.dock',
          id: 'mdw-task-timers',
          order: 15,
          locale: NS,
          inject: () => ({
            openWorkPage: () => ctx.layout.selectPanel('mdw-work'),
          }),
        }, MdwTimers))
      },
    }
  },
})
