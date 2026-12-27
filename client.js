/**
 * dsh-gh-console · Client 半
 *
 * 右侧栏页签「GitHub 控制台」：
 *   概览（账号 / 组织 / 仓库）→ 仓库详情（Issues / PR / Actions / 提交）→ 设置（token 状态）。
 * 数据全部来自 host 的 /github-console/api，token 不进浏览器。
 */

window.__ModuleLoader__.load({
  id: 'dsh-gh-console',
  factory(require) {
    const React = require('react')
    const { useCallback, useEffect, useMemo, useRef, useState } = React
    let LANG = (() => {
      try {
        const saved = localStorage.getItem('ghc.lang')
        if (saved === 'zh' || saved === 'en') return saved
      } catch (error) {}
      return String(navigator.language || '').toLowerCase().startsWith('zh') ? 'zh' : 'en'
    })()

    const setLanguage = (next) => {
      if (next !== 'zh' && next !== 'en') return
      LANG = next
      try {
        localStorage.setItem('ghc.lang', next)
      } catch (error) {}
      window.dispatchEvent(new Event('ghc-lang-change'))
    }

    const EN = {
      'GitHub 控制台': 'GitHub Console',
      'GitHub 控制台（可拖动）': 'GitHub Console (draggable)',
      '账号 / 组织 / 仓库状态': 'Account / orgs / repos',
      '组织': 'Orgs',
      '个': '',
      '无': 'none',
      '还没有加入组织': 'Not in any organization yet',
      '仓库': 'Repositories',
      '公开': 'Public',
      '私有': 'Private',
      '全部': 'All',
      '最近推送': 'Recently pushed',
      '按 star': 'By stars',
      '按 issue 数': 'By issues',
      '按名称': 'By name',
      '搜索仓库名 / 描述': 'Filter your repos by name / description',
      '没有匹配的仓库': 'No matching repositories',
      '刷新数据': 'Refresh',
      '刷新中…': 'Refreshing…',
      '＋ 新建仓库': '+ New repo',
      '◉ 悬浮窗已显示': '● Capsule shown',
      '◌ 显示悬浮窗': '○ Show capsule',
      '★ 合计 ': 'Stars ',
      '未关 issue ': 'Open issues ',
      'API 剩余 ': 'API ',
      '打开网页': 'Open on GitHub',
      '新建 Issue': 'New issue',
      '刷新': 'Refresh',
      '返回仓库列表': 'Back to repos',
      '文件': 'Files',
      '提交': 'Commits',
      '加载目录…': 'Loading directory…',
      '加载文件…': 'Loading file…',
      '加载 Issues…': 'Loading issues…',
      '加载 PR…': 'Loading pull requests…',
      '加载 Actions…': 'Loading runs…',
      '加载提交…': 'Loading commits…',
      '点击左侧文件查看内容': 'Select a file on the left to preview it',
      '关闭预览': 'Close preview',
      '连接': 'Connection',
      '状态': 'Status',
      '语言': 'Language',
      '代码预览': 'Code preview',
      '如何获取 token': 'How to get a token',
      '1. 打开 GitHub 的 Fine-grained tokens（推荐）或 Classic tokens；': '1. Open GitHub Fine-grained tokens (recommended) or Classic tokens;',
      '2. Generate new token，Name 随便填，Expiration 选 90 天；': '2. Generate new token, any name, expiration 90 days;',
      '3. 细粒度选 All repositories，权限 Contents/Issues/Pull requests/Actions 读写 + Metadata 读；': '3. Fine-grained: All repositories; Contents/Issues/Pull requests/Actions RW + Metadata R;',
      '4. 经典 token 勾 repo + workflow；': '4. Classic token: check repo + workflow;',
      '5. 复制 github_pat_ / ghp_ 开头的字符串粘贴到上面。': '5. Copy the github_pat_ / ghp_ string and paste it above.',
      '注意：token 只显示一次；组织仓库可能需要管理员批准；缺权限会 403。': 'Note: the token is shown once; org repos may need admin approval; missing scopes return 403.',
      '关闭后文件页只显示列表，点文件直接在浏览器打开。': 'When off, the Files tab lists files and opens them on GitHub.',
      '按 commit SHA 缓存；超过上限自动删除最久未访问的文件；关闭磁盘缓存会清理已有缓存。': 'Cached by commit SHA; LRU eviction over the limit; disabling clears the disk cache.',
      '通知': 'Notifications',
      '未读': 'unread',
      '没有未读': 'No unread',
      '全部已读': 'Mark all read',
      '已读': 'Read',
      '没有通知': 'No notifications',
      '使用 DeepSeek Harness 的 AI 接口翻译通知标题（会消耗模型用量）': 'Translate notification titles with the DeepSeek Harness AI API (consumes model usage)',
      '标题由 DSH 的 AI 接口翻译；翻译会消耗模型用量。': 'Titles translated by the DSH AI API; translation consumes model usage.',
      '翻译': 'Translate',
      '翻译中…': 'Translating…',
      '显示译文': 'Show translation',
      '显示原文': 'Show original',
      '使用 DSH 当前配置的 AI 模型翻译通知标题': 'Translate notification titles with the AI model configured in DSH',
      '标题由 DSH 的 AI 模型翻译。': 'Titles translated by the DSH AI model.',
      '检查间隔': 'Check interval',
      '刷新': 'Refresh',
      '间隔': 'Interval',
      '不检查': 'Off',
      '15 分钟': '15 minutes',
      '30 分钟': '30 minutes',
      '1 小时': '1 hour',
      '2 小时': '2 hours',
      '立即刷新': 'Refresh now',
      '自动刷新': 'Auto refresh',
      '不自动刷新': 'Off',
      '切换账号': 'Switch account',
      '退出登录': 'Log out',
      '设置 Token': 'Set token',
      '设置 GitHub Token': 'Set GitHub token',
      '保存并验证': 'Save & verify',
      '控制台、悬浮窗和通知共用这个计时器，默认 1 小时；修改后会重置倒计时。': 'One shared timer for the console, capsule and notifications. Defaults to 1 hour; changing it resets the countdown.',
      '立即检查': 'Check now',
      '不检查': 'Off',
      '有未读时，顶栏铃铛和右下角悬浮胶囊会显示未读数。': 'Unread counts appear on the header bell and the floating capsule.',
      '版本': 'Version',
      '取消 Star': 'Unstar',
      '关于': 'About',
      '源码': 'Source',
      'GitHub 仓库': 'GitHub repository',
      '问题反馈': 'Issues',
      '更新日志': 'Releases',
      '许可证': 'License',
      '有新版本': 'update available',
      '源码和问题反馈都在 GitHub。': 'Source code and issue tracker live on GitHub.',
      '检查更新': 'Check for updates',
      '自述': 'README',
      '← 返回': '← Back',
      'README 加载失败': 'Failed to load README',
      '重试': 'Retry',
      '重新检查': 'Recheck',
      '首页': 'Home',
      '加载 README…': 'Loading README…',
      '这个仓库没有 README（自述文件）': 'This repository has no README',
      'README 是二进制文件': 'README is a binary file',
      '在 GitHub 打开': 'Open on GitHub',
      '显示': 'Display',
      '在文件页显示代码预览': 'Show code preview in the Files tab',
      '关闭后文件页只显示文件列表，点文件直接在浏览器打开；缓存与分支浏览不受影响。': 'When off, the Files tab only lists files and opens them on GitHub; caching and branches still work.',
      '空目录': 'Empty directory',
      '目录': 'dir',
      '二进制文件，无法在面板里预览': 'Binary file — cannot preview here',
      '文件较大（超过 1MB），请在浏览器中查看': 'File is larger than 1MB — open it in the browser',
      '…（已截断，完整内容请打开网页）': '… (truncated, open on GitHub for the full file)',
      '刷新分支并重新拉取当前目录（Git 节点变了才会重新下载）': 'Refresh branches and reload this directory (re-download only when the commit changes)',
      '没有打开的 Issue': 'No open issues',
      '关闭': 'Close',
      '没有打开的 PR': 'No open pull requests',
      '合并': 'Merge',
      '没有 Actions 运行记录': 'No workflow runs',
      '重跑': 'Re-run',
      '没有提交记录': 'No commits',
      '搜索 GitHub 仓库': 'Search GitHub',
      '搜索 GitHub：仓库 / Issue / 用户 / 代码': 'Search GitHub: repos / issues / users / code',
      '搜索': 'Search',
      '搜索中': 'Searching',
      '搜索中…': 'Searching…',
      '结果': 'Results',
      '加载更多': 'Load more',
      '没有找到匹配结果，换个关键词或类型试试': 'No results — try another keyword or type',
      '输入关键词后回车，或点右侧「搜索」': 'Type a keyword and press Enter, or click Search',
      '用户': 'Users',
      '代码': 'Code',
      '连接设置': 'Connection',
      '替换 token': 'Replace token',
      '保存 token': 'Save token',
      '保存': 'Save',
      '保存中…': 'Saving…',
      '已保存': 'Saved',
      '已保存，并验证通过': 'Saved and verified',
      '在哪里获取 token': 'Where to get a token',
      '打开 GitHub 令牌设置页': 'Open GitHub token settings',
      '说明': 'Notes',
      '文件缓存': 'File cache',
      '磁盘缓存已启用': 'Disk cache enabled',
      '磁盘缓存已关闭': 'Disk cache disabled',
      '读取中…': 'Loading…',
      '启用磁盘缓存（按 commit SHA 存，重启后仍命中）': 'Enable disk cache (stored by commit SHA, survives restarts)',
      '上限': 'Limit',
      '清理缓存': 'Clear cache',
      '缓存服务需要重启一次 DSH 后生效': 'Cache service needs one DSH restart to activate',
      '找不到组织信息，刷新试试': 'Org info not found — try refreshing',
      '打开组织主页': 'Open org page',
      '新建仓库': 'New repository',
      '归属': 'Owner',
      '我的账号': 'My account',
      '（组织）': ' (org)',
      '仓库名': 'Repository name',
      '简介（可选）': 'Description (optional)',
      '私有仓库': 'Private repository',
      '初始化 README（推送已有项目时建议取消）': 'Initialize with README (uncheck when pushing an existing project)',
      '取消': 'Cancel',
      '确定': 'OK',
      '创建': 'Create',
      '标题': 'Title',
      '正文（可选）': 'Body (optional)',
      '标题不能为空': 'Title is required',
      '仓库名不能为空': 'Repository name is required',
      'Issue 已创建': 'Issue created',
      '仓库已创建': 'Repository created',
      '完成': 'Done',
      '处理中…': 'Working…',
      '最小化': 'Minimize',
      '隐藏': 'Hide',
      '打开控制台': 'Console',
      '没有仓库': 'No repositories',
      '加载中…': 'Loading…',
      '已连接 ': 'Connected ',
      ' 返回仓库列表': ' Back to repos',
      'ghp_… 或 github_pat_…': 'ghp_… or github_pat_…',
      '未连接': 'Not connected',
      '来源：': 'Source: ',
      '已用 ': 'Used ',
      '个分支': 'branches',
      '个文件': 'files',
      '1. 打开 GitHub 的 ': '1. Open GitHub ',
      '（推荐）或 ': ' (recommended) or ',
      '2. 点 Generate new token，Name 随便填（如 dsh-github），Expiration 选 90 天': '2. Click Generate new token, any name (e.g. dsh-github), expiration 90 days',
      '3. 细粒度：Repository access 选 All repositories（或只选要管的仓库）': '3. Fine-grained: Repository access → All repositories (or only the ones you manage)',
      '4. 权限勾选：Contents RW、Issues RW、Pull requests RW、Actions RW、Metadata R': '4. Permissions: Contents RW, Issues RW, Pull requests RW, Actions RW, Metadata R',
      '5. 经典 token：勾选 repo + workflow 两个 scope': '5. Classic token: check repo + workflow scopes',
      '6. 点 Generate，复制 github_pat_ / ghp_ 开头的字符串，粘贴到上面的输入框': '6. Click Generate, copy the github_pat_ / ghp_ string and paste it above',
      '注意：token 只显示一次，关掉页面就看不到了；组织仓库需要组织管理员批准这个 token；没权限时 GitHub 会在操作时报 403。': 'Note: the token is shown only once; org repos may need admin approval; GitHub returns 403 when permissions are missing.',
      'token 存在 DSH 的 credential store（记录 dsh-github/token），不会交给浏览器。': 'The token is stored in the DSH credential store (record dsh-github/token) and never sent to the browser.',
      'Token 存在 DSH 的 credential store（记录 dsh-github/token），不会交给浏览器。': 'The token is stored in the DSH credential store (record dsh-github/token) and never sent to the browser.',
      '权限建议：repo + workflow；要读组织仓库再加 read:org。': 'Suggested scopes: repo + workflow; add read:org to read org repos.',
      '同一个 token 与对话里的 github_* 工具共用。': 'The same token is shared with the github_* tools in chat.',
      '超过上限时自动删除最久未访问的缓存文件；关闭磁盘缓存时会自动清理已有缓存；只缓存你浏览过的目录和文件，不会下载整个仓库。': 'Evicts least-recently-used files when over the limit; clearing the disk cache happens automatically when disabled; only directories/files you browsed are cached — never the whole repo.',
      '搜索服务还没生效：这里新增了 host 路由，需要完全退出并重开一次 DSH 后可用（重启后本会话还在）。': 'Search is not active yet — fully quit and reopen DSH once (a new host route was added; this session survives).',
      '还没有加入组织': 'Not in any organization yet',
    }

    const EN_RULES = [
      [/^API 剩余 /, 'API '],
      [/^★ 合计 /, 'Stars '],
      [/^未关 issue /, 'Open issues '],
      [/^已连接 /, 'Connected '],
      [/^来源：/, 'Source: '],
      [/^已用 /, 'Used '],
      [/^共 (.+) 个 · 第 (.+) 页$/, '$1 results · page $2'],
      [/^在 (.+) 新建 Issue$/, 'New issue in $1'],
      [/^请求失败（HTTP (.+)）$/, 'Request failed (HTTP $1)'],
      [/^未连接 GitHub：/, 'Not connected to GitHub: '],
      [/ 个分支$/, ' branches'],
      [/ 个文件$/, ' files'],
      [/ 分钟前$/, ' min ago'],
      [/ 小时前$/, ' hr ago'],
      [/ 天前$/, ' days ago'],
      [/ 个月前$/, ' mo ago'],
      [/ 年前$/, ' yr ago'],
      [/^刚刚$/, 'just now'],
      [/ 条未读$/, ' unread'],
      [/^上次刷新 (.+) · 下次刷新 (.+)$/, 'Updated $1 · next refresh $2'],
      [/^已是最新版本 /, 'Up to date: '],
      [/^发现新版本 (.+)，正在重载…$/, 'New version $1 found, reloading…'],
      [/^上次刷新 /, 'Updated '],
      [/^通知 (.+) 未读$/, 'Notifications $1 unread'],
      [/ 分钟$/, ' min'],
      [/ 个$/, ''],
      [/ 公开/, ' public'],
      [/ 私有/, ' private'],
      [/ 组织/, ' orgs'],
      [/ 仓$/, ' repos'],
      [/ 仓 /, ' repos '],
    ]

    const tr = (value) => {
      if (LANG !== 'en' || typeof value !== 'string' || !value) return value
      if (Object.prototype.hasOwnProperty.call(EN, value)) return EN[value]
      let out = value
      for (const [pattern, replacement] of EN_RULES) {
        if (pattern.test(out)) out = out.replace(pattern, replacement)
      }
      return out
    }

    const localizeProps = (props) => {
      let next = null
      for (const key of ['placeholder', 'title', 'aria-label', 'alt']) {
        if (typeof props[key] === 'string') {
          const translated = tr(props[key])
          if (translated !== props[key]) {
            next = next || { ...props }
            next[key] = translated
          }
        }
      }
      return next || props
    }

    const h = (type, props, ...children) =>
      React.createElement(
        type,
        props ? localizeProps(props) : props,
        ...children.map((child) => (typeof child === 'string' ? tr(child) : child)),
      )
    const tag = (name) => (props, ...kids) => h(name, props, ...kids)
    const div = tag('div')
    const span = tag('span')
    const button = tag('button')
    const input = tag('input')
    const textarea = tag('textarea')
    const select = tag('select')
    const option = tag('option')

    const API = '/github-console/api'
    const CLIENT_TREE_CACHE = new Map()
    const CLIENT_BRANCH_CACHE = new Map()
    const CLIENT_CACHE_TTL = 2 * 60 * 1000

    const NOTIF = { data: null, loading: false, error: '', subs: new Set(), at: 0 }
    const resetNotifStore = () => {
      NOTIF.data = null
      NOTIF.at = 0
      NOTIF.error = ''
      NOTIF.loading = false
      for (const cb of NOTIF.subs) {
        try { cb(NOTIF) } catch (error) {}
      }
    }

    const REFRESH_KEY = 'ghc.refresh.mins'
    const REFRESH = { timer: null, nextAt: 0, subs: new Set() }
    let GH_CONNECTED = false
    const refreshMinutes = () => {
      try {
        const raw = localStorage.getItem(REFRESH_KEY)
        const value = raw == null ? 60 : Number(raw)
        return Number.isFinite(value) && value > 0 ? value : 0
      } catch (error) {
        return 60
      }
    }
    const refreshSubscribers = () => {
      for (const cb of REFRESH.subs) {
        try { cb() } catch (error) {}
      }
    }
    const stopRefresh = () => {
      if (REFRESH.timer) {
        window.clearInterval(REFRESH.timer)
        REFRESH.timer = null
      }
      REFRESH.nextAt = 0
    }
    const scheduleRefresh = () => {
      if (REFRESH.timer) {
        window.clearInterval(REFRESH.timer)
        REFRESH.timer = null
      }
      if (!GH_CONNECTED) {
        REFRESH.nextAt = 0
        return
      }
      const minutes = refreshMinutes()
      if (!minutes) {
        REFRESH.nextAt = 0
        return
      }
      REFRESH.nextAt = Date.now() + minutes * 60 * 1000
      REFRESH.timer = window.setInterval(() => {
        REFRESH.nextAt = Date.now() + minutes * 60 * 1000
        refreshSubscribers()
      }, minutes * 60 * 1000)
    }
    const subscribeRefresh = (cb) => {
      REFRESH.subs.add(cb)
      if (!REFRESH.timer) scheduleRefresh()
      return () => {
        REFRESH.subs.delete(cb)
        if (!REFRESH.subs.size && REFRESH.timer) {
          window.clearInterval(REFRESH.timer)
          REFRESH.timer = null
        }
      }
    }
    const refreshNow = () => {
      if (!GH_CONNECTED) return
      scheduleRefresh()
      refreshSubscribers()
    }
    const notifySubs = () => {
      for (const cb of NOTIF.subs) {
        try { cb(NOTIF) } catch (error) {}
      }
    }
    const loadNotifications = async (force) => {
      if (!GH_CONNECTED) return
      if (NOTIF.loading) return
      if (!force && NOTIF.data && Date.now() - NOTIF.at < 30 * 1000) return
      NOTIF.loading = true
      NOTIF.error = ''
      notifySubs()
      try {
        NOTIF.data = await request('/notifications' + (force ? '?force=1' : ''))
        NOTIF.at = Date.now()
      } catch (error) {
        NOTIF.error = error.message
      } finally {
        NOTIF.loading = false
        notifySubs()
      }
    }
    const subscribeNotif = (cb) => {
      NOTIF.subs.add(cb)
      cb(NOTIF)
      if (!NOTIF.data && !NOTIF.loading) loadNotifications(true)
      return () => { NOTIF.subs.delete(cb) }
    }
    const TAB_ID = 'github-console'

    const CSS = "\n.ghc-root { height: 100%; display: flex; flex-direction: column; overflow: hidden;\n  font-family: inherit; font-size: 12.5px; color: var(--dsw-alias-label-primary, #15181D);\n  background: var(--dsw-alias-bg-base, transparent); }\n.ghc-scroll { flex: 1; overflow: auto; padding: 10px 12px 18px; }\n.ghc-head { display: flex; align-items: center; gap: 9px; padding: 10px 12px; border-bottom: 1px solid var(--dsw-alias-border-l1, #E7E9EE); }\n.ghc-avatar { width: 30px; height: 30px; border-radius: 50%; background: var(--dsw-alias-border-l1, #E7E9EE); flex: none; }\n.ghc-head-main { min-width: 0; flex: 1; }\n.ghc-title { font-weight: 600; font-size: 13px; line-height: 1.25; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.ghc-sub { color: var(--dsw-alias-label-secondary, #5B6270); font-size: 11px; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.ghc-iconbtn { border: 0; background: transparent; color: var(--dsw-alias-label-secondary, #5B6270); cursor: pointer; padding: 4px; border-radius: 6px; display: inline-flex; align-items: center; justify-content: center; }\n.ghc-iconbtn:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(0,0,0,.06)); color: var(--dsw-alias-label-primary, #15181D); }\n.ghc-quota { display: flex; align-items: center; gap: 6px; padding: 6px 12px; font-size: 11px; color: var(--dsw-alias-label-secondary, #5B6270); border-bottom: 1px solid var(--dsw-alias-border-l1, #E7E9EE); flex-wrap: wrap; }\n.ghc-quota b { font-weight: 600; color: var(--dsw-alias-label-primary, #15181D); }\n.ghc-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-success-primary, #2E9E6B); display: inline-block; }\n.ghc-dot.off { background: var(--dsw-alias-state-error-primary, #D14343); }\n.ghc-sec { margin-top: 14px; }\n.ghc-sec-title { display: flex; align-items: center; justify-content: space-between; font-size: 11px; font-weight: 600; letter-spacing: .02em; color: var(--dsw-alias-label-secondary, #5B6270); margin-bottom: 7px; }\n.ghc-orgs { display: flex; flex-wrap: wrap; gap: 6px; }\n.ghc-org { display: inline-flex; align-items: center; gap: 5px; padding: 4px 8px 4px 4px; border: 1px solid var(--dsw-alias-border-l1, #E7E9EE); border-radius: 999px; background: transparent; cursor: pointer; color: inherit; font: inherit; }\n.ghc-org:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(0,0,0,.05)); }\n.ghc-org img { width: 16px; height: 16px; border-radius: 50%; }\n.ghc-toolbar { display: flex; flex-direction: column; gap: 7px; margin: 8px 0; }\n.ghc-search { width: 100%; box-sizing: border-box; padding: 6px 8px; border-radius: 7px; border: 1px solid var(--dsw-alias-border-l1, #E7E9EE); background: var(--dsw-alias-bg-layer-1, #fff); color: inherit; font: inherit; outline: none; }\n.ghc-search:focus { border-color: var(--dsw-alias-brand-primary, #3E6FE0); }\n.ghc-row { display: flex; gap: 6px; align-items: center; }\n.ghc-select { flex: 1; padding: 5px 6px; border-radius: 7px; border: 1px solid var(--dsw-alias-border-l1, #E7E9EE); background: var(--dsw-alias-bg-layer-1, #fff); color: inherit; font: inherit; }\n.ghc-chips { display: flex; gap: 4px; }\n.ghc-chip { border: 1px solid var(--dsw-alias-border-l1, #E7E9EE); background: transparent; color: var(--dsw-alias-label-secondary, #5B6270); padding: 3px 8px; border-radius: 999px; font: inherit; font-size: 11px; cursor: pointer; }\n.ghc-chip.active { color: var(--dsw-alias-brand-primary, #3E6FE0); border-color: var(--dsw-alias-brand-primary, #3E6FE0); background: rgba(62,111,224,.08); }\n.ghc-repo { display: block; width: 100%; text-align: left; border: 1px solid var(--dsw-alias-border-l1, #E7E9EE); background: transparent; border-radius: 9px; padding: 9px 10px; margin-bottom: 7px; cursor: pointer; color: inherit; font: inherit; }\n.ghc-repo:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(0,0,0,.04)); border-color: var(--dsw-alias-border-l2, #D6DAE2); }\n.ghc-repo-top { display: flex; align-items: center; gap: 6px; }\n.ghc-repo-name { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; }\n.ghc-badge { font-size: 10px; padding: 1px 5px; border-radius: 4px; border: 1px solid var(--dsw-alias-border-l1, #E7E9EE); color: var(--dsw-alias-label-secondary, #5B6270); flex: none; }\n.ghc-badge.private { color: var(--dsw-alias-state-warn-primary, #B87514); border-color: rgba(184,117,20,.35); }\n.ghc-repo-desc { color: var(--dsw-alias-label-secondary, #5B6270); font-size: 11.5px; margin-top: 3px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }\n.ghc-meta { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 6px; font-size: 11px; color: var(--dsw-alias-label-secondary, #5B6270); }\n.ghc-meta b { font-weight: 600; color: var(--dsw-alias-label-primary, #15181D); }\n.ghc-back { display: inline-flex; align-items: center; gap: 4px; border: 0; background: transparent; color: var(--dsw-alias-label-secondary, #5B6270); font: inherit; font-size: 11.5px; cursor: pointer; padding: 4px 0; }\n.ghc-back:hover { color: var(--dsw-alias-label-primary, #15181D); }\n.ghc-h2 { font-size: 14px; font-weight: 650; margin: 4px 0 2px; overflow-wrap: anywhere; }\n.ghc-desc { color: var(--dsw-alias-label-secondary, #5B6270); font-size: 11.5px; margin: 3px 0 8px; }\n.ghc-pills { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }\n.ghc-pill { display: inline-flex; gap: 4px; align-items: center; font-size: 11px; border: 1px solid var(--dsw-alias-border-l1, #E7E9EE); border-radius: 999px; padding: 3px 8px; color: var(--dsw-alias-label-secondary, #5B6270); }\n.ghc-pill b { color: var(--dsw-alias-label-primary, #15181D); font-weight: 600; }\n.ghc-actions { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }\n.ghc-btn { border: 1px solid var(--dsw-alias-border-l1, #E7E9EE); background: var(--dsw-alias-bg-layer-1, #fff); color: inherit; border-radius: 7px; padding: 5px 9px; font: inherit; font-size: 11.5px; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; }\n.ghc-btn:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(0,0,0,.05)); }\n.ghc-btn.primary { background: #3E6FE0; border-color: #3E6FE0; color: #fff; }\n.ghc-btn.primary:hover { filter: brightness(1.05); }\n.ghc-btn:disabled { opacity: .55; cursor: default; }\n.ghc-tabs { display: flex; gap: 2px; border-bottom: 1px solid var(--dsw-alias-border-l1, #E7E9EE); margin-bottom: 8px; }\n.ghc-tab { border: 0; background: transparent; color: var(--dsw-alias-label-secondary, #5B6270); font: inherit; font-size: 12px; padding: 6px 8px; cursor: pointer; border-bottom: 2px solid transparent; }\n.ghc-tab.active { color: var(--dsw-alias-brand-primary, #3E6FE0); border-bottom-color: var(--dsw-alias-brand-primary, #3E6FE0); }\n.ghc-item { border: 1px solid var(--dsw-alias-border-l1, #E7E9EE); border-radius: 8px; padding: 8px 9px; margin-bottom: 6px; }\n.ghc-item-top { display: flex; gap: 6px; align-items: baseline; }\n.ghc-num { color: var(--dsw-alias-label-secondary, #5B6270); font-size: 11px; flex: none; }\n.ghc-item-title { flex: 1; min-width: 0; font-weight: 550; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; cursor: pointer; }\n.ghc-item-title:hover { color: var(--dsw-alias-brand-primary, #3E6FE0); }\n.ghc-item-meta { display: flex; flex-wrap: wrap; gap: 8px; font-size: 11px; color: var(--dsw-alias-label-secondary, #5B6270); margin-top: 4px; align-items: center; }\n.ghc-label { font-size: 10px; border: 1px solid var(--dsw-alias-border-l1, #E7E9EE); padding: 0 5px; border-radius: 999px; }\n.ghc-empty { color: var(--dsw-alias-label-secondary, #5B6270); text-align: center; padding: 26px 8px; font-size: 12px; line-height: 1.7; }\n.ghc-error { margin: 10px 0; padding: 9px 10px; border: 1px solid rgba(209,67,67,.35); background: rgba(209,67,67,.06); color: var(--dsw-alias-state-error-primary, #D14343); border-radius: 8px; font-size: 11.5px; line-height: 1.6; }\n.ghc-loading { color: var(--dsw-alias-label-secondary, #5B6270); text-align: center; padding: 30px 0; font-size: 12px; }\n.ghc-modal-mask { position: fixed; inset: 0; background: rgba(0,0,0,.28); display: flex; align-items: center; justify-content: center; z-index: 60; }\n.ghc-modal { width: min(420px, calc(100vw - 48px)); background: var(--dsw-alias-bg-layer-1, #fff); border-radius: 12px; padding: 15px 16px 13px; box-shadow: 0 18px 48px rgba(0,0,0,.24); }\n.ghc-modal h3 { margin: 0 0 10px; font-size: 14px; }\n.ghc-field { margin-bottom: 9px; }\n.ghc-field > label { display: block; font-size: 11px; color: var(--dsw-alias-label-secondary, #5B6270); margin-bottom: 3px; }\n.ghc-input, .ghc-textarea { width: 100%; box-sizing: border-box; border: 1px solid var(--dsw-alias-border-l1, #E7E9EE); border-radius: 7px; padding: 6px 8px; font: inherit; background: var(--dsw-alias-bg-layer-1, #fff); color: inherit; }\n.ghc-textarea { min-height: 76px; resize: vertical; }\n.ghc-check { display: flex; align-items: center; gap: 6px; font-size: 12px; }\n.ghc-modal-actions { display: flex; justify-content: flex-end; gap: 7px; margin-top: 12px; }\n.ghc-toast { position: sticky; bottom: 8px; margin: 8px 0 0; padding: 7px 9px; border-radius: 8px; font-size: 11.5px; border: 1px solid var(--dsw-alias-border-l1, #E7E9EE); background: var(--dsw-alias-bg-layer-1, #fff); color: inherit; box-shadow: 0 6px 18px rgba(0,0,0,.12); white-space: pre-wrap; }\n.ghc-toast.err { border-color: rgba(209,67,67,.35); color: var(--dsw-alias-state-error-primary, #D14343); }\n.ghc-run-ok { color: var(--dsw-alias-state-success-primary, #2E9E6B); }\n.ghc-run-bad { color: var(--dsw-alias-state-error-primary, #D14343); }\n.ghc-run-run { color: var(--dsw-alias-state-warn-primary, #B87514); }\n.ghc-muted { color: var(--dsw-alias-label-secondary, #5B6270); }\n"

    const CAP_CSS = "\n.ghc-cap, .ghc-cap * { -webkit-app-region: no-drag; app-region: no-drag; }\n.ghc-cap { position: fixed; right: 14px; bottom: 86px; z-index: 55; font-family: inherit; font-size: 12px; color: var(--dsw-alias-label-primary, #15181D); }\n.ghc-cap-pill { display: flex; align-items: center; gap: 6px; background: var(--dsw-alias-bg-layer-1, #fff); border: 1px solid var(--dsw-alias-border-l1, #E7E9EE); border-radius: 999px; padding: 5px 10px 5px 7px; box-shadow: 0 6px 18px rgba(0,0,0,.16); cursor: pointer; }\n.ghc-cap-pill:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(0,0,0,.05)); }\n.ghc-cap-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-success-primary, #2E9E6B); }\n.ghc-cap-card { width: 288px; background: var(--dsw-alias-bg-layer-2, #fff); border: 1px solid var(--dsw-alias-border-l1, #E7E9EE); border-radius: 12px; box-shadow: 0 16px 40px rgba(0,0,0,.24); padding: 10px 11px; }\n.ghc-cap-head { display: flex; align-items: center; gap: 7px; }\n.ghc-cap-name { flex: 1; min-width: 0; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.ghc-cap-x { border: 0; background: transparent; color: var(--dsw-alias-label-secondary, #5B6270); cursor: pointer; padding: 2px 4px; border-radius: 5px; font: inherit; }\n.ghc-cap-x:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(0,0,0,.06)); }\n.ghc-cap-stats { display: flex; gap: 6px; margin: 8px 0; }\n.ghc-cap-stat { flex: 1; border: 1px solid var(--dsw-alias-border-l1, #E7E9EE); border-radius: 8px; padding: 5px 6px; text-align: center; }\n.ghc-cap-stat b { display: block; font-size: 13px; }\n.ghc-cap-stat span { color: var(--dsw-alias-label-secondary, #5B6270); font-size: 10px; }\n.ghc-cap-sec { font-size: 10px; color: var(--dsw-alias-label-secondary, #5B6270); font-weight: 600; margin: 8px 0 5px; }\n.ghc-cap-repo { display: flex; align-items: center; gap: 6px; width: 100%; text-align: left; border: 1px solid transparent; background: transparent; border-radius: 7px; padding: 4px 6px; cursor: pointer; color: inherit; font: inherit; }\n.ghc-cap-repo:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(0,0,0,.05)); }\n.ghc-cap-repo-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.ghc-cap-repo-meta { color: var(--dsw-alias-label-secondary, #5B6270); font-size: 10.5px; flex: none; }\n.ghc-cap-actions { display: flex; gap: 5px; margin-top: 8px; }\n.ghc-cap-actions .ghc-btn { flex: 1; justify-content: center; }\n.ghc-cap-err { color: var(--dsw-alias-state-error-primary, #D14343); font-size: 10.5px; margin-top: 6px; }\n"

    const THEME_CSS = "\n:root { --ghc-blue: #4F7CF7; --ghc-blue-2: #6E8CFF; --ghc-green: #2DA44E; --ghc-amber: #D29922; --ghc-purple: #8250DF; --ghc-red: #D14343; }\n.ghc-root { background: linear-gradient(180deg, rgba(79,124,247,.06), transparent 160px), var(--dsw-alias-bg-base, transparent); }\n.ghc-head { background: linear-gradient(180deg, rgba(79,124,247,.10), transparent); }\n.ghc-avatar { box-shadow: 0 0 0 2px rgba(79,124,247,.35), 0 2px 8px rgba(0,0,0,.18); }\n.ghc-title { letter-spacing: .1px; }\n.ghc-quota { background: linear-gradient(90deg, rgba(79,124,247,.12), rgba(45,164,78,.06) 60%, transparent); }\n.ghc-quota b { color: var(--ghc-blue); }\n.ghc-sec-title { justify-content: flex-start; gap: 6px; }\n.ghc-sec-title::before { content: ''; width: 3px; height: 11px; border-radius: 2px; background: linear-gradient(180deg, var(--ghc-blue), var(--ghc-purple)); display: inline-block; }\n.ghc-sec-title > span:last-child { margin-left: auto; }\n.ghc-org { background: rgba(79,124,247,.10); border-color: rgba(79,124,247,.28); }\n.ghc-org:hover { background: rgba(79,124,247,.18); border-color: rgba(79,124,247,.5); }\n.ghc-search, .ghc-select { background: var(--dsw-alias-bg-layer-1, #fff); border-color: rgba(127,127,127,.2); }\n.ghc-search:focus { border-color: var(--ghc-blue); box-shadow: 0 0 0 3px rgba(79,124,247,.16); }\n.ghc-chip { border-color: rgba(127,127,127,.22); }\n.ghc-chip.active { color: var(--ghc-blue); border-color: var(--ghc-blue); background: rgba(79,124,247,.14); }\n.ghc-repo { position: relative; background: var(--dsw-alias-bg-layer-1, #fff); border-color: rgba(127,127,127,.16); transition: transform .12s ease, border-color .12s ease, box-shadow .12s ease; overflow: hidden; }\n.ghc-repo::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: linear-gradient(180deg, var(--ghc-blue), var(--ghc-purple)); opacity: 0; transition: opacity .12s ease; }\n.ghc-repo:hover { border-color: rgba(79,124,247,.45); transform: translateY(-1px); box-shadow: 0 6px 16px rgba(0,0,0,.14); }\n.ghc-repo:hover::before { opacity: 1; }\n.ghc-badge { background: rgba(127,127,127,.10); border-color: rgba(127,127,127,.2); }\n.ghc-badge.private { color: var(--ghc-amber); border-color: rgba(210,153,34,.4); background: rgba(210,153,34,.12); }\n.ghc-meta span:nth-child(1) b { color: var(--ghc-amber); }\n.ghc-meta span:nth-child(3) b { color: var(--ghc-green); }\n.ghc-pill { background: rgba(79,124,247,.08); border-color: rgba(79,124,247,.22); }\n.ghc-pill b { color: var(--ghc-blue); }\n.ghc-btn { background: var(--dsw-alias-bg-layer-1, #fff); }\n.ghc-btn:hover { border-color: rgba(79,124,247,.4); background: rgba(79,124,247,.08); }\n.ghc-btn.primary { background: linear-gradient(180deg, var(--ghc-blue-2), var(--ghc-blue)); border-color: transparent; color: #fff; box-shadow: 0 3px 10px rgba(79,124,247,.35); }\n.ghc-btn.primary:hover { filter: brightness(1.06); }\n.ghc-tabs { gap: 4px; }\n.ghc-tab { border-radius: 7px 7px 0 0; }\n.ghc-tab:hover { background: rgba(79,124,247,.08); color: var(--ghc-blue); }\n.ghc-tab.active { color: var(--ghc-blue); border-bottom-color: var(--ghc-blue); background: rgba(79,124,247,.08); }\n.ghc-item { background: var(--dsw-alias-bg-layer-1, #fff); border-color: rgba(127,127,127,.16); }\n.ghc-run-ok { color: var(--ghc-green); }\n.ghc-run-bad { color: var(--ghc-red); }\n.ghc-run-run { color: var(--ghc-amber); }\n.ghc-label { background: rgba(127,127,127,.10); border-color: rgba(127,127,127,.2); }\n.ghc-modal { border: 1px solid rgba(79,124,247,.25); }\n.ghc-modal h3 { display: flex; align-items: center; gap: 6px; }\n.ghc-modal h3::before { content: ''; width: 4px; height: 14px; border-radius: 2px; background: linear-gradient(180deg, var(--ghc-blue), var(--ghc-purple)); }\n.ghc-cap-pill { background: linear-gradient(135deg, rgba(79,124,247,.22), rgba(130,80,223,.12)), var(--dsw-alias-bg-layer-1, #fff); border-color: rgba(79,124,247,.4); }\n.ghc-cap-pill:hover { background: linear-gradient(135deg, rgba(79,124,247,.3), rgba(130,80,223,.18)), var(--dsw-alias-bg-layer-1, #fff); }\n.ghc-cap-card { border-color: rgba(79,124,247,.3); background: var(--dsw-alias-bg-layer-2, #fff); }\n.ghc-cap-head { padding: 2px 2px 8px; border-bottom: 1px solid rgba(127,127,127,.14); margin-bottom: 2px; }\n.ghc-cap-stat { background: linear-gradient(180deg, rgba(79,124,247,.10), transparent); border-color: rgba(79,124,247,.18); }\n.ghc-cap-stat b { color: var(--ghc-blue); }\n.ghc-cap-repo:hover { background: rgba(79,124,247,.10); }\n.ghc-cap-actions .ghc-btn.primary { flex: 1; }\n"

    const BUTTON_CSS = "\n.ghc-btn { border-color: rgba(127,127,127,.3); background: rgba(127,127,127,.10); transition: background .12s ease, border-color .12s ease, color .12s ease, transform .08s ease; }\n.ghc-btn:hover { border-color: rgba(79,124,247,.55); background: rgba(79,124,247,.16); color: var(--ghc-blue); }\n.ghc-btn:active { transform: translateY(1px); }\n.ghc-btn.blue { background: rgba(79,124,247,.16); border-color: rgba(79,124,247,.42); color: var(--ghc-blue); }\n.ghc-btn.blue:hover { background: rgba(79,124,247,.26); }\n.ghc-btn.green { background: rgba(45,164,78,.14); border-color: rgba(45,164,78,.4); color: var(--ghc-green); }\n.ghc-btn.green:hover { background: rgba(45,164,78,.24); }\n.ghc-btn.amber { background: rgba(210,153,34,.14); border-color: rgba(210,153,34,.42); color: var(--ghc-amber); }\n.ghc-btn.amber:hover { background: rgba(210,153,34,.24); }\n.ghc-btn.purple { background: linear-gradient(180deg, #9B6BFF, #8250DF); border-color: transparent; color: #fff; box-shadow: 0 3px 10px rgba(130,80,223,.35); }\n.ghc-btn.purple:hover { filter: brightness(1.07); color: #fff; }\n.ghc-btn.danger { color: var(--ghc-red); border-color: rgba(209,67,67,.4); background: rgba(209,67,67,.12); }\n.ghc-btn.danger:hover { background: rgba(209,67,67,.2); }\n.ghc-btn.small { padding: 2px 7px; font-size: 10.5px; }\n.ghc-iconbtn:hover { background: rgba(79,124,247,.16); color: var(--ghc-blue); }\n.ghc-tab.active { background: rgba(79,124,247,.12); }\n.ghc-cap-actions .ghc-btn.primary { flex: 1; }\n"

    const VIVID_CSS = "\n.ghc-btn { font-weight: 500; letter-spacing: .1px; }\n.ghc-btn.primary, .ghc-btn.purple {\n  background: linear-gradient(135deg, #B18CFF 0%, #8250DF 45%, #6D28D9 100%);\n  border-color: transparent;\n  color: #fff;\n  box-shadow: 0 6px 18px rgba(124,58,237,.45), inset 0 1px 0 rgba(255,255,255,.28);\n}\n.ghc-btn.primary:hover, .ghc-btn.purple:hover {\n  transform: translateY(-1px);\n  box-shadow: 0 10px 26px rgba(124,58,237,.6), inset 0 1px 0 rgba(255,255,255,.35);\n  filter: brightness(1.06);\n}\n.ghc-btn.blue {\n  background: linear-gradient(135deg, rgba(110,140,255,.38), rgba(79,124,247,.16));\n  border-color: rgba(130,160,255,.75);\n  box-shadow: 0 0 0 1px rgba(79,124,247,.12), inset 0 1px 0 rgba(255,255,255,.12);\n}\n.ghc-btn.blue:hover {\n  background: linear-gradient(135deg, rgba(110,140,255,.55), rgba(79,124,247,.28));\n  box-shadow: 0 4px 14px rgba(79,124,247,.45), inset 0 1px 0 rgba(255,255,255,.2);\n  transform: translateY(-1px);\n}\n.ghc-btn.green {\n  background: linear-gradient(135deg, rgba(45,164,78,.34), rgba(45,164,78,.14));\n  border-color: rgba(70,190,110,.7);\n  box-shadow: 0 0 0 1px rgba(45,164,78,.12), inset 0 1px 0 rgba(255,255,255,.1);\n}\n.ghc-btn.green:hover {\n  background: linear-gradient(135deg, rgba(45,164,78,.5), rgba(45,164,78,.24));\n  box-shadow: 0 4px 14px rgba(45,164,78,.4);\n  transform: translateY(-1px);\n}\n.ghc-btn.amber {\n  background: linear-gradient(135deg, rgba(210,153,34,.32), rgba(210,153,34,.12));\n  border-color: rgba(230,175,60,.7);\n  box-shadow: 0 0 0 1px rgba(210,153,34,.12), inset 0 1px 0 rgba(255,255,255,.1);\n}\n.ghc-btn.amber:hover {\n  background: linear-gradient(135deg, rgba(210,153,34,.48), rgba(210,153,34,.22));\n  box-shadow: 0 4px 14px rgba(210,153,34,.38);\n  transform: translateY(-1px);\n}\n.ghc-btn.danger {\n  background: linear-gradient(135deg, rgba(209,67,67,.3), rgba(209,67,67,.12));\n  border-color: rgba(230,90,90,.7);\n}\n.ghc-btn.danger:hover { box-shadow: 0 3px 12px rgba(209,67,67,.35); }\n.ghc-iconbtn:hover {\n  background: linear-gradient(135deg, rgba(110,140,255,.3), rgba(124,58,237,.2));\n  color: #B9C8FF;\n  box-shadow: 0 0 12px rgba(79,124,247,.35);\n}\n.ghc-iconbtn { border-radius: 8px; transition: background .12s ease, color .12s ease, box-shadow .12s ease; }\n.ghc-tab.active { text-shadow: 0 0 12px rgba(79,124,247,.65); }\n.ghc-sec-title::before { box-shadow: 0 0 8px rgba(130,80,223,.7); }\n.ghc-cap-pill {\n  box-shadow: 0 6px 20px rgba(124,58,237,.38), inset 0 1px 0 rgba(255,255,255,.12);\n}\n.ghc-cap-pill:hover {\n  box-shadow: 0 10px 26px rgba(124,58,237,.5), inset 0 1px 0 rgba(255,255,255,.2);\n  transform: translateY(-1px);\n}\n.ghc-cap-card {\n  box-shadow: 0 18px 46px rgba(0,0,0,.3), 0 0 0 1px rgba(124,58,237,.18), inset 0 1px 0 rgba(255,255,255,.05);\n}\n.ghc-repo:hover { box-shadow: 0 10px 24px rgba(79,124,247,.25); }\n.ghc-org:hover { box-shadow: 0 0 14px rgba(79,124,247,.35); }\n.ghc-card, .ghc-btn, .ghc-cap-pill { transition: transform .12s ease, box-shadow .16s ease, background .16s ease, filter .12s ease; }\n"

    const HEAD_CSS = "\n.ghc-head {\n  background: linear-gradient(120deg, #3E6FE0 0%, #6A5AF9 52%, #8250DF 100%);\n  border-bottom-color: transparent;\n  box-shadow: 0 8px 22px rgba(62,111,224,.38), inset 0 -1px 0 rgba(255,255,255,.18);\n  position: relative;\n}\n.ghc-head::after {\n  content: '';\n  position: absolute; left: 0; right: 0; bottom: 0; height: 1px;\n  background: linear-gradient(90deg, transparent, rgba(255,255,255,.55), transparent);\n}\n.ghc-head .ghc-title { color: #fff; text-shadow: 0 1px 2px rgba(0,0,0,.18); }\n.ghc-head .ghc-sub { color: rgba(255,255,255,.82); }\n.ghc-head .ghc-iconbtn { color: rgba(255,255,255,.9); }\n.ghc-head .ghc-iconbtn:hover { background: rgba(255,255,255,.2); color: #fff; box-shadow: 0 0 0 1px rgba(255,255,255,.25); }\n.ghc-head .ghc-avatar { box-shadow: 0 0 0 2px rgba(255,255,255,.75), 0 2px 8px rgba(0,0,0,.25); }\n.ghc-quota { border-bottom-color: rgba(127,127,127,.14); }\n"

    const SEARCHBAR_CSS = "\n.ghc-searchbar { display: flex; align-items: center; gap: 6px; padding: 8px 10px; border-bottom: 1px solid rgba(127,127,127,.16); background: linear-gradient(180deg, rgba(79,124,247,.14), rgba(79,124,247,.02)); color: var(--ghc-blue); }\n.ghc-searchbar-input { flex: 1; min-width: 0; border: 1px solid rgba(127,127,127,.3); border-radius: 8px; padding: 6px 9px; background: var(--dsw-alias-bg-layer-1, #fff); color: var(--dsw-alias-label-primary, #15181D); font: inherit; outline: none; transition: border-color .12s ease, box-shadow .12s ease; }\n.ghc-searchbar-input::placeholder { color: var(--dsw-alias-label-secondary, #5B6270); }\n.ghc-searchbar-input:focus { border-color: var(--ghc-blue); box-shadow: 0 0 0 3px rgba(79,124,247,.2); }\n.ghc-searchbar-type { flex: none; border: 1px solid rgba(127,127,127,.3); border-radius: 8px; padding: 5px 4px; background: var(--dsw-alias-bg-layer-1, #fff); color: var(--dsw-alias-label-primary, #15181D); font: inherit; font-size: 11px; }\n.ghc-searchbar .ghc-btn { flex: none; }\n"

    const FILE_CSS = "\n.ghc-badge.public { color: var(--ghc-green); border-color: rgba(45,164,78,.45); background: rgba(45,164,78,.14); }\n.ghc-crumbs { display: flex; flex-wrap: wrap; align-items: center; gap: 2px; font-size: 11.5px; margin-bottom: 6px; }\n.ghc-file { display: flex; align-items: center; gap: 7px; width: 100%; text-align: left; border: 1px solid rgba(127,127,127,.18); background: var(--dsw-alias-bg-layer-1, #fff); border-radius: 8px; padding: 6px 9px; margin-bottom: 4px; color: inherit; font: inherit; cursor: pointer; transition: background .12s ease, border-color .12s ease; }\n.ghc-file:hover { border-color: rgba(79,124,247,.5); background: rgba(79,124,247,.1); }\n.ghc-file-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.ghc-file-size { color: var(--dsw-alias-label-secondary, #5B6270); font-size: 10.5px; }\n.ghc-file-head { display: flex; align-items: center; gap: 7px; margin: 6px 0; }\n.ghc-code { background: var(--dsw-alias-bg-layer-1, #fff); border: 1px solid rgba(127,127,127,.2); border-radius: 10px; padding: 10px 12px; overflow: auto; max-height: 460px; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 11px; line-height: 1.55; white-space: pre; tab-size: 2; }\n"

    const ACTIONSBAR_CSS = "\n.ghc-actions-bar { display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 10px; border-bottom: 1px solid rgba(127,127,127,.14); background: linear-gradient(180deg, rgba(79,124,247,.08), transparent); }\n.ghc-actions-bar .ghc-btn { flex: none; }\n"

    const SPLIT_CSS = "\n.ghc-split { display: flex; gap: 8px; align-items: flex-start; }\n.ghc-split-left { width: 200px; flex: none; max-height: 520px; overflow: auto; padding-right: 6px; border-right: 1px solid rgba(127,127,127,.16); }\n.ghc-split-right { flex: 1; min-width: 0; } .ghc-split.single .ghc-split-right { display: none; } .ghc-split.single .ghc-split-left { width: 100%; border-right: 0; max-height: none; }\n.ghc-file.active { border-color: var(--ghc-blue); background: rgba(79,124,247,.16); }\n"

    const SETTINGS_CSS = "\n.ghc-settings { display: flex; flex-direction: column; gap: 10px; }\n.ghc-card { border: 1px solid rgba(127,127,127,.18); border-radius: 12px; padding: 10px 12px; background: var(--dsw-alias-bg-layer-1, #fff); }\n.ghc-card-title { font-size: 12px; font-weight: 700; margin-bottom: 6px; }\n.ghc-field { display: flex; align-items: center; gap: 8px; padding: 7px 0; border-top: 1px solid rgba(127,127,127,.1); }\n.ghc-field:first-of-type { border-top: 0; }\n.ghc-field-label { width: 96px; flex: none; font-size: 11.5px; color: var(--dsw-alias-label-secondary, #5B6270); }\n.ghc-field-body { flex: 1; min-width: 0; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; } .ghc-field-body .ghc-input { flex: 1 1 160px; min-width: 0; }\n.ghc-hint { font-size: 10.5px; color: var(--dsw-alias-label-secondary, #5B6270); line-height: 1.7; margin-top: 6px; }\n.ghc-details { margin-top: 6px; }\n.ghc-details summary { cursor: pointer; font-size: 11px; color: var(--ghc-blue); }\n.ghc-details-body { font-size: 10.5px; color: var(--dsw-alias-label-secondary, #5B6270); line-height: 1.8; margin-top: 4px; }\n"

    const NOTIF_CSS = "\n.ghc-head-row { display: flex; align-items: center; gap: 8px; margin: 4px 0 8px; }\n.ghc-head-actions { margin-left: auto; display: flex; gap: 6px; }\n.ghc-notif { display: flex; align-items: flex-start; gap: 8px; border: 1px solid rgba(127,127,127,.16); border-radius: 9px; padding: 8px 9px; margin-bottom: 6px; background: var(--dsw-alias-bg-layer-1, #fff); }\n.ghc-notif.unread { border-color: rgba(79,124,247,.45); background: rgba(79,124,247,.08); }\n.ghc-notif-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--ghc-blue); margin-top: 4px; flex: none; }\n.ghc-notif-dot.read { background: rgba(127,127,127,.4); }\n.ghc-notif-main { flex: 1; min-width: 0; }\n.ghc-notif-title { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; cursor: pointer; }\n.ghc-notif-title:hover { color: var(--ghc-blue); }\n.ghc-notif-meta { font-size: 10.5px; color: var(--dsw-alias-label-secondary, #5B6270); margin-top: 3px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.ghc-bell-badge { position: absolute; top: -2px; right: -2px; min-width: 13px; height: 13px; padding: 0 3px; border-radius: 999px; background: var(--ghc-red); color: #fff; font-size: 9px; line-height: 13px; text-align: center; }\n.ghc-cap-unread { font-size: 9.5px; color: #fff; background: var(--ghc-red); border: 0; border-radius: 999px; padding: 1px 5px; cursor: default; }\n.ghc-cap-unread[title] { cursor: pointer; }\n"

    const CAPMETA_CSS = ".ghc-cap-meta { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 8px; font-size: 10px; color: var(--dsw-alias-label-secondary, #5B6270); margin: 6px 2px 0; }\n.ghc-cap-meta span { white-space: nowrap; }\n"

    const TOPICS_CSS = ".ghc-topics { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 5px; }\n.ghc-topics.detail { margin-bottom: 10px; }\n.ghc-topic { font-size: 9.5px; padding: 0 6px; border-radius: 999px; background: rgba(79,124,247,.12); border: 1px solid rgba(79,124,247,.28); color: var(--ghc-blue); line-height: 15px; }\n"

    const HEADTIMER_CSS = ".ghc-head-timer { font-size: 10px; color: rgba(255,255,255,.9); background: rgba(255,255,255,.16); border: 1px solid rgba(255,255,255,.22); border-radius: 999px; padding: 2px 7px; white-space: nowrap; flex: none; }\n"

    const BELL_CSS = ".ghc-iconbtn.has-badge svg { position: relative; z-index: 2; }\n.ghc-bell-badge { position: absolute; top: -3px; right: -5px; min-width: 14px; height: 14px; padding: 0 2px; box-sizing: border-box; border-radius: 999px; background: var(--ghc-red); color: #fff; font-size: 8px; line-height: 14px; font-weight: 600; text-align: center; z-index: 1; box-shadow: 0 0 0 1.5px rgba(62,111,224,.95); }\n"

    const HEADICON_CSS = ".ghc-head .ghc-iconbtn { padding: 5px; }\n.ghc-head .ghc-iconbtn svg { width: 19px; height: 19px; }\n"

    const README_CSS = ".ghc-readme-card { border: 1px solid rgba(127,127,127,.18); border-radius: 12px; padding: 10px 12px; background: var(--dsw-alias-bg-layer-1, #fff); }\n.ghc-readme-head { display: flex; align-items: center; gap: 6px; margin-bottom: 8px; padding-bottom: 8px; border-bottom: 1px solid rgba(127,127,127,.14); }\n.ghc-readme-name { font-weight: 600; font-size: 12px; }\n.ghc-markdown { font-size: 12.5px; line-height: 1.7; overflow-wrap: anywhere; }\n.ghc-md-h { font-weight: 700; margin: 14px 0 6px; line-height: 1.35; }\n.ghc-md-h1 { font-size: 18px; border-bottom: 1px solid rgba(127,127,127,.18); padding-bottom: 6px; }\n.ghc-md-h2 { font-size: 15.5px; }\n.ghc-md-h3, .ghc-md-h4 { font-size: 13.5px; }\n.ghc-md-p { margin: 6px 0; }\n.ghc-md-ul { margin: 4px 0 8px; padding-left: 20px; }\n.ghc-md-ul li { margin: 3px 0; }\n.ghc-md-pre { background: rgba(127,127,127,.10); border: 1px solid rgba(127,127,127,.18); border-radius: 8px; padding: 8px 10px; overflow: auto; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; line-height: 1.55; white-space: pre; }\n.ghc-md-code { background: rgba(127,127,127,.14); border-radius: 4px; padding: 0 4px; font-family: ui-monospace, Menlo, monospace; font-size: 11px; }\n.ghc-md-hr { border: 0; border-top: 1px solid rgba(127,127,127,.2); margin: 12px 0; }\n.ghc-md-table { overflow-x: auto; margin: 6px 0; }\n.ghc-md-tr { display: flex; border-bottom: 1px solid rgba(127,127,127,.12); }\n.ghc-md-th { font-weight: 700; }\n.ghc-md-td { flex: 1; padding: 4px 8px; min-width: 90px; font-size: 11.5px; }\n.ghc-md-quote { border-left: 3px solid rgba(127,127,127,.3); padding-left: 8px; margin: 6px 0; color: var(--dsw-alias-label-secondary, #5B6270); }\n.ghc-md-trunc { font-size: 11px; color: var(--dsw-alias-label-secondary, #5B6270); margin-bottom: 6px; padding: 4px 8px; border-radius: 6px; background: rgba(127,127,127,.08); } .ghc-md-img { color: var(--dsw-alias-label-secondary, #5B6270); font-size: 11px; }\n"

    const ensureStyles = () => {
      let style = document.getElementById('ghc-style')
      if (!style) {
        style = document.createElement('style')
        style.id = 'ghc-style'
        document.head.appendChild(style)
      }
      style.textContent = CSS + CAP_CSS + THEME_CSS + BUTTON_CSS + VIVID_CSS + HEAD_CSS + SEARCHBAR_CSS + FILE_CSS + ACTIONSBAR_CSS + SPLIT_CSS + SETTINGS_CSS + README_CSS + '.ghc-markdown .ghc-link { color: #4F7CF7; cursor: pointer; text-decoration: underline; text-underline-offset: 2px; } .ghc-markdown .ghc-link:hover { opacity: .75; } .ghc-markdown .ghc-md-img-el { display: inline-block; max-width: 100%; height: auto; margin: 6px 0; border-radius: 8px; border: 1px solid rgba(127,127,127,.18); vertical-align: middle; } .ghc-markdown .ghc-md-linkwrap { cursor: pointer; }' + '.ghc-title-btn { border: 0; background: transparent; padding: 0; font: inherit; color: inherit; text-align: left; cursor: pointer; } .ghc-title-btn:hover { text-decoration: underline; }' + '.ghc-md-more { margin-top: 14px; padding-top: 10px; border-top: 1px solid rgba(127,127,127,.18); font-size: 11.5px; line-height: 1.8; color: var(--dsw-alias-label-secondary, #5B6270); } .ghc-md-more-link { border: 0; background: transparent; padding: 0; font: inherit; cursor: pointer; text-decoration: underline; text-underline-offset: 2px; }' + '.ghc-root { position: relative; } .ghc-modal-mask.ghc-modal-local { position: absolute; padding: 12px; } .ghc-modal-mask.ghc-modal-local .ghc-modal { width: 100%; max-width: 420px; max-height: 100%; overflow-y: auto; box-sizing: border-box; } .ghc-modal-mask.ghc-modal-local .ghc-modal-actions { position: sticky; bottom: -13px; background: var(--dsw-alias-bg-layer-1, #fff); padding-bottom: 2px; }' + '.ghc-login-guide { text-align: center; padding: 26px 10px 18px; } .ghc-login-icon { display: inline-flex; align-items: center; justify-content: center; width: 56px; height: 56px; border-radius: 16px; background: rgba(79,124,247,.12); color: var(--ghc-blue, #4F7CF7); margin-bottom: 10px; } .ghc-login-title { font-size: 15px; font-weight: 700; margin-bottom: 6px; } .ghc-login-desc { font-size: 12px; line-height: 1.7; color: var(--dsw-alias-label-secondary, #5B6270); max-width: 310px; margin: 0 auto 12px; } .ghc-login-steps { display: inline-block; text-align: left; font-size: 11.5px; line-height: 1.9; color: var(--dsw-alias-label-secondary, #5B6270); margin-bottom: 14px; } .ghc-login-guide .ghc-btn { display: block; margin: 0 auto; padding: 7px 16px; } .ghc-login-hint { font-size: 10.5px; color: var(--dsw-alias-label-secondary, #5B6270); margin-top: 10px; line-height: 1.6; }' + NOTIF_CSS + CAPMETA_CSS + TOPICS_CSS + HEADTIMER_CSS + BELL_CSS + HEADICON_CSS
    }

    const fmtNum = (n) => (typeof n === 'number' ? (n >= 10000 ? (n / 1000).toFixed(1) + 'k' : String(n)) : '—')
    const topicsRow = (repo, limit, extraClass) =>
      repo && repo.topics && repo.topics.length
        ? h('div', { className: 'ghc-topics' + (extraClass ? ' ' + extraClass : '') },
            repo.topics.slice(0, limit || 4).map((topic) => h('span', { key: topic, className: 'ghc-topic' }, topic)),
          )
        : null

    const fmtSize = (n) => {
      if (n === 0) return '0 B'
      if (!n) return ''
      if (n < 1024) return n + ' B'
      if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB'
      return (n / 1048576).toFixed(1) + ' MB'
    }

    const relTime = (iso) => {
      if (!iso) return ''
      const t = new Date(iso).getTime()
      if (!Number.isFinite(t)) return ''
      const diff = Date.now() - t
      const min = Math.floor(diff / 60000)
      if (min < 1) return '刚刚'
      if (min < 60) return min + ' 分钟前'
      const hour = Math.floor(min / 60)
      if (hour < 24) return hour + ' 小时前'
      const day = Math.floor(hour / 24)
      if (day < 30) return day + ' 天前'
      const month = Math.floor(day / 30)
      if (month < 12) return month + ' 个月前'
      return Math.floor(month / 12) + ' 年前'
    }

    const openExternal = (url) => {
      if (!url) return
      try {
        window.open(url, '_blank', 'noopener')
      } catch (error) {
        /* ignore */
      }
    }

    const request = async (path, init) => {
      const response = await fetch(API + path, {
        ...init,
        headers: { 'content-type': 'application/json', 'x-ghc-client': '1', ...((init && init.headers) || {}) },
      })
      let data = null
      try {
        data = await response.json()
      } catch (error) {
        data = null
      }
      if (!response.ok || !data || data.ok === false) {
        const issue = (data && data.error) || {}
        const error = new Error(issue.message || '请求失败（HTTP ' + response.status + '）')
        error.code = issue.code || 'HTTP_' + response.status
        throw error
      }
      return data
    }

    const README_CACHE = new Map()
    const README_INFLIGHT = new Map()
    const README_STORE_KEY = 'ghc.readme.persist.v1'
    const README_PERSIST = new Map()
    let readmePersistTimer = null
    const readmePersistKey = (repo, lang, path) => repo + '|' + lang + '|' + (path || '')
    const saveReadmePersist = () => {
      if (readmePersistTimer) return
      readmePersistTimer = setTimeout(() => {
        readmePersistTimer = null
        try {
          const sorted = Array.from(README_PERSIST.entries()).sort((a, b) => ((b[1] && b[1].at) || 0) - ((a[1] && a[1].at) || 0))
          const out = {}
          let total = 0
          let count = 0
          for (const pair of sorted) {
            const parts = pair[0].split('|')
            if (parts.length !== 3) continue
            const len = pair[1] && pair[1].data && pair[1].data.text ? pair[1].data.text.length : 0
            if (total + len > 1200000) continue
            out[pair[0]] = pair[1]
            total += len
            count += 1
            if (count >= 10) break
          }
          localStorage.setItem(README_STORE_KEY, JSON.stringify(out))
        } catch (error) {}
      }, 300)
    }
    const hydrateReadmeCache = () => {
      README_CACHE.clear()
      for (const pair of README_PERSIST) {
        const parts = pair[0].split('|')
        if (parts.length !== 3 || parts[1] !== LANG || parts[2] !== '' || !pair[1] || !pair[1].data) continue
        README_CACHE.set(parts[0], { at: pair[1].at || 0, ref: '', data: pair[1].data, pushedAt: pair[1].pushedAt })
      }
    }
    const clearReadmeCache = () => {
      README_CACHE.clear()
      README_PERSIST.clear()
      README_INFLIGHT.clear()
      if (readmePersistTimer) { clearTimeout(readmePersistTimer); readmePersistTimer = null }
      try { localStorage.removeItem(README_STORE_KEY) } catch (error) {}
    }
    const writeReadmeToHost = (repo, lang, path, entry) => {
      try {
        const data = entry && entry.data
        if (!data || !data.exists || (!data.text && !data.binary)) return
        request('/readme-cache', {
          method: 'POST',
          body: JSON.stringify({
            repo, lang, path: path || '',
            entry: {
              name: data.name || '',
              text: data.text || '',
              truncated: !!data.truncated,
              binary: !!data.binary,
              exists: data.exists !== false,
              tooLarge: !!data.tooLarge,
              pushedAt: (entry && entry.pushedAt) || '',
              htmlUrl: data.htmlUrl || '',
              at: (entry && entry.at) || Date.now(),
            },
          }),
        }).catch(() => {})
      } catch (error) {}
    }
    const setReadmePushedAt = (repo, lang, path, pushedAt) => {
      const key = readmePersistKey(repo, lang, path || '')
      const entry = README_PERSIST.get(key)
      if (entry) {
        entry.pushedAt = pushedAt
        saveReadmePersist()
        writeReadmeToHost(repo, lang, path || '', entry)
      }
      if (!path && lang === LANG) {
        const mem = README_CACHE.get(repo)
        if (mem) mem.pushedAt = pushedAt
      }
    }
    try {
      const storedRaw = localStorage.getItem(README_STORE_KEY)
      if (storedRaw) {
        const stored = JSON.parse(storedRaw)
        for (const key of Object.keys(stored || {})) README_PERSIST.set(key, stored[key])
      }
    } catch (error) {}
    hydrateReadmeCache()
    if (typeof window !== 'undefined') {
      window.addEventListener('ghc-lang-change', () => { hydrateReadmeCache() })
    }
    try {
      request('/readme-cache').then((out) => {
        if (!out || !Array.isArray(out.entries)) return
        let changed = false
        for (const item of out.entries) {
          if (!item || !item.repo || !item.lang) continue
          const key = readmePersistKey(item.repo, item.lang, item.path || '')
          if (README_PERSIST.has(key)) continue
          README_PERSIST.set(key, { at: item.at || 0, data: { exists: item.exists !== false, name: item.name || 'README.md', text: item.text || '', binary: !!item.binary, truncated: !!item.truncated, tooLarge: !!item.tooLarge, path: item.path || '', htmlUrl: item.htmlUrl || '' }, pushedAt: item.pushedAt || '' })
          changed = true
        }
        if (changed) hydrateReadmeCache()
      }).catch(() => {})
    } catch (error) {}
    const fetchReadme = (fullName, ref, raw, path) => {
      if (!fullName) return Promise.resolve(null)
      const lang = LANG
      const cacheKey = lang + '|' + fullName + (raw ? '|raw' : '') + (path ? '|' + path : '')
      if (README_INFLIGHT.has(cacheKey)) return README_INFLIGHT.get(cacheKey)
      const task = (async () => {
        try {
          const data = await request('/readme?repo=' + encodeURIComponent(fullName) + (ref ? '&ref=' + encodeURIComponent(ref) : '') + (raw ? '&raw=1' : '') + (path ? '&path=' + encodeURIComponent(path) : '') + '&lang=' + encodeURIComponent(lang))
          if (!path) {
            if (LANG !== lang) return data
            const prevEntry = README_CACHE.get(fullName)
            let merged = data
            if (data.tooLarge && !data.text && prevEntry && prevEntry.data && prevEntry.data.text) {
              merged = { ...data, text: prevEntry.data.text, truncated: !!prevEntry.data.truncated }
            }
            README_CACHE.set(fullName, { at: Date.now(), ref: ref || '', data: merged, pushedAt: prevEntry ? prevEntry.pushedAt : undefined })
            const pkey = readmePersistKey(fullName, lang, '')
            const prevPersist = README_PERSIST.get(pkey)
            const nextEntry = { at: Date.now(), data: merged, pushedAt: prevEntry && prevEntry.pushedAt ? prevEntry.pushedAt : (prevPersist ? prevPersist.pushedAt : undefined) }
            README_PERSIST.set(pkey, nextEntry)
            saveReadmePersist()
            writeReadmeToHost(fullName, lang, '', nextEntry)
            window.dispatchEvent(new CustomEvent('ghc-readme-data', { detail: { repo: fullName, data: merged } }))
            return merged
          }
          {
            const pkey = readmePersistKey(fullName, lang, path)
            const prevPersist = README_PERSIST.get(pkey)
            let merged = data
            if (data && data.tooLarge && !data.text && prevPersist && prevPersist.data && prevPersist.data.text) {
              merged = { ...data, text: prevPersist.data.text, truncated: !!prevPersist.data.truncated }
            }
            const nextEntry = { at: Date.now(), data: merged, pushedAt: prevPersist ? prevPersist.pushedAt : undefined }
            README_PERSIST.set(pkey, nextEntry)
            saveReadmePersist()
            writeReadmeToHost(fullName, lang, path, nextEntry)
            return merged
          }
        } catch (error) {
          return { exists: false, failed: true, message: (error && error.message) || 'README 加载失败' }
        } finally {
          README_INFLIGHT.delete(cacheKey)
        }
      })()
      README_INFLIGHT.set(cacheKey, task)
      return task
    }

    const prefetchReadmes = (repos) => {
      try {
        const now = Date.now()
        const source = Array.isArray(repos) ? repos.slice() : []
        source.sort((a, b) => String((b && (b.pushedAt || b.updatedAt)) || '').localeCompare(String((a && (a.pushedAt || a.updatedAt)) || '')))
        const queue = []
        for (const repo of source.slice(0, 50)) {
          if (!repo || !repo.fullName) continue
          const cached = README_CACHE.get(repo.fullName)
          if (cached && now - cached.at < 30000) continue
          queue.push(repo)
        }
        let cursor = 0
        const next = () => {
          if (cursor >= queue.length) return
          const repo = queue[cursor++]
          fetchReadme(repo.fullName, repo.defaultBranch || '').then((res) => {
            const entry = README_CACHE.get(repo.fullName)
            if (entry && res && res.exists) {
              if (res.tooLarge) {
                if (entry.pushedAt && repo.pushedAt && entry.pushedAt !== repo.pushedAt) setReadmePushedAt(repo.fullName, LANG, '', '')
              } else if (repo.pushedAt) {
                setReadmePushedAt(repo.fullName, LANG, '', repo.pushedAt)
              }
            }
            next()
          }).catch(() => next())
        }
        const workers = Math.min(4, queue.length)
        for (let i = 0; i < workers; i++) next()
      } catch (error) {}
    }

    const Icon = ({ name, size = 14 }) => {
      const common = { width: size, height: size, viewBox: '0 0 16 16', fill: 'currentColor', 'aria-hidden': 'true' }
      switch (name) {
        case 'refresh':
          return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' },
            h('path', { d: 'M20 11a8 8 0 1 0-2.34 5.66' }),
            h('path', { d: 'M20 4v7h-7' }),
          )
        case 'gear':
          return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', 'aria-hidden': 'true' },
            h('path', { d: 'M4 7h16M4 12h16M4 17h16' }),
            h('circle', { cx: 9, cy: 7, r: 2, fill: 'currentColor', stroke: 'none' }),
            h('circle', { cx: 15, cy: 12, r: 2, fill: 'currentColor', stroke: 'none' }),
            h('circle', { cx: 8, cy: 17, r: 2, fill: 'currentColor', stroke: 'none' }),
          )
        case 'back':
          return h('svg', common, h('path', { d: 'M9.8 3.3 5.1 8l4.7 4.7 1.06-1.06L7.2 8l3.66-3.64L9.8 3.3Z' }))
        case 'star':
          return h('svg', { ...common, fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinejoin: 'round' }, h('path', { d: 'm8 1.8 1.9 3.85 4.25.62-3.07 3 .72 4.23L8 11.5l-3.8 2 .72-4.23-3.07-3 4.25-.62L8 1.8Z' }))
        case 'star-filled':
          return h('svg', { ...common, fill: 'currentColor', stroke: 'none' }, h('path', { d: 'm8 1.8 1.9 3.85 4.25.62-3.07 3 .72 4.23L8 11.5l-3.8 2 .72-4.23-3.07-3 4.25-.62L8 1.8Z' }))
        case 'ext':
          return h('svg', common, h('path', { d: 'M6.5 2H2v12h12V9.5h-1.5V12.5h-9v-9H6.5V2Z' }), h('path', { d: 'M9 2h5v5h-1.5V4.56L7.53 9.53 6.47 8.47 11.44 3.5H9V2Z' }))
        case 'issue':
          return h('svg', common, h('circle', { cx: 8, cy: 8, r: 6, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.5 }), h('circle', { cx: 8, cy: 8, r: 1.6 }))
        case 'bell':
          return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' },
            h('path', { d: 'M6 9.5a6 6 0 0 1 12 0c0 4 1.4 5.4 2 6H4c.6-.6 2-2 2-6Z' }),
            h('path', { d: 'M9.8 19a2.2 2.2 0 0 0 4.4 0' }),
          )
        case 'minus':
          return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', 'aria-hidden': 'true' },
            h('path', { d: 'M5 12h14' }),
          )
        case 'folder':
          return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinejoin: 'round', 'aria-hidden': 'true' },
            h('path', { d: 'M3.5 6.5A1.5 1.5 0 0 1 5 5h4l2 2.5h8a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 18.5H5A1.5 1.5 0 0 1 3.5 17V6.5Z' }),
          )
        case 'file':
          return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinejoin: 'round', 'aria-hidden': 'true' },
            h('path', { d: 'M6 3.5h7l5 5V20a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 6 20V3.5Z' }),
            h('path', { d: 'M13 3.5V9h5' }),
          )
        case 'branch':
          return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', 'aria-hidden': 'true' },
            h('circle', { cx: 7, cy: 6, r: 2.2 }),
            h('circle', { cx: 7, cy: 18, r: 2.2 }),
            h('circle', { cx: 17, cy: 9, r: 2.2 }),
            h('path', { d: 'M7 8.2v7.6M17 11.2c0 3-2.6 4.2-5.6 4.2H9.2' }),
          )
        case 'search':
          return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round', 'aria-hidden': 'true' },
            h('circle', { cx: 11, cy: 11, r: 6.5 }),
            h('path', { d: 'm16 16 4.5 4.5' }),
          )
        default:
          return null
      }
    }

    function GuideIcon(props) {
      return h('svg', { width: 16, height: 16, viewBox: '0 0 16 16', fill: 'currentColor', 'aria-hidden': 'true', ...props },
        h('path', { d: 'M8 .8a7.2 7.2 0 0 0-2.28 14.03c.36.07.5-.16.5-.35v-1.2c-2 .43-2.42-.97-2.42-.97-.33-.83-.8-1.05-.8-1.05-.66-.45.05-.44.05-.44.72.05 1.1.74 1.1.74.65 1.1 1.7.78 2.12.6.06-.47.25-.78.46-.96-1.6-.18-3.28-.8-3.28-3.55 0-.79.28-1.43.74-1.94-.07-.18-.32-.9.07-1.9 0 0 .6-.19 1.98.74a6.9 6.9 0 0 1 3.6 0c1.37-.93 1.97-.74 1.97-.74.4 1 .15 1.72.07 1.9.46.5.74 1.15.74 1.94 0 2.76-1.69 3.36-3.3 3.54.26.22.49.66.49 1.34v1.98c0 .2.13.43.5.35A7.2 7.2 0 0 0 8 .8Z' }))
    }

    const Avatar = ({ src, login, size = 18 }) =>
      src ? h('img', { src, alt: login || '', style: { width: size, height: size, borderRadius: '50%' } }) : null

    const Modal = ({ title, children, onClose, onOk, okText, busy, local }) =>
      h('div', { className: 'ghc-modal-mask' + (local ? ' ghc-modal-local' : ''), onClick: onClose },
        h('div', { className: 'ghc-modal', onClick: (e) => e.stopPropagation() },
          h('h3', null, title),
          children,
          h('div', { className: 'ghc-modal-actions' },
            h('button', { className: 'ghc-btn', onClick: onClose }, '取消'),
            onOk ? h('button', { className: 'ghc-btn primary', onClick: onOk, disabled: busy }, busy ? '处理中…' : okText || '确定') : null,
          ),
        ),
      )

    function SearchView({ query, type, setType, onSearch, results, total, page, loading, error, onOpenRepo, onLoadMore }) {
      const tabs = [['repositories', '仓库'], ['issues', 'Issues'], ['users', '用户'], ['code', '代码']]
      const retry = () => onSearch(query, 1, type)

      const repoRow = (repo) =>
        h('button', { key: repo.fullName, className: 'ghc-repo', onClick: () => onOpenRepo(repo.fullName) },
          h('div', { className: 'ghc-repo-top' },
            span({ className: 'ghc-repo-name' }, repo.fullName),
            repo.private ? span({ className: 'ghc-badge private' }, '私有') : span({ className: 'ghc-badge public' }, '公开'),
            repo.archived ? span({ className: 'ghc-badge' }, '归档') : null,
          ),
          repo.description ? h('div', { className: 'ghc-repo-desc' }, repo.description) : null,
          topicsRow(repo),
          h('div', { className: 'ghc-meta' },
            span(null, '★ ', h('b', null, fmtNum(repo.stars))),
            span(null, 'fork ', h('b', null, fmtNum(repo.forks))),
            span(null, 'issue ', h('b', null, fmtNum(repo.openIssues))),
            repo.language ? span(null, repo.language) : null,
            span(null, relTime(repo.pushedAt || repo.updatedAt)),
          ),
        )

      const issueRow = (it) =>
        h('div', { key: it.repo + '#' + it.number, className: 'ghc-item' },
          h('div', { className: 'ghc-item-top' },
            span({ className: 'ghc-num' }, (it.isPull ? 'PR ' : '#') + it.number),
            span({ className: 'ghc-item-title', onClick: () => openExternal(it.htmlUrl), title: it.title }, it.title),
          ),
          h('div', { className: 'ghc-item-meta' },
            span({ className: 'ghc-link', onClick: () => openExternal('https://github.com/' + it.repo) }, it.repo),
            span({ className: 'ghc-label' }, it.state),
            it.comments ? span(null, '评论 ' + it.comments) : null,
            span(null, relTime(it.updatedAt)),
          ),
        )

      const userRow = (it) =>
        h('button', { key: it.login, className: 'ghc-repo', onClick: () => openExternal(it.htmlUrl) },
          h('div', { className: 'ghc-repo-top' },
            h('img', { src: it.avatarUrl, alt: it.login, style: { width: 20, height: 20, borderRadius: '50%' } }),
            span({ className: 'ghc-repo-name' }, it.login),
            span({ className: 'ghc-badge' }, it.type || 'user'),
          ),
        )

      const codeRow = (it) =>
        h('div', { key: it.repo + ':' + it.path, className: 'ghc-item' },
          h('div', { className: 'ghc-item-top' },
            span({ className: 'ghc-item-title', onClick: () => openExternal(it.htmlUrl), title: it.path }, it.name || it.path),
          ),
          h('div', { className: 'ghc-item-meta' },
            span({ className: 'ghc-muted' }, it.path),
            it.repo ? span({ className: 'ghc-link', onClick: () => openExternal('https://github.com/' + it.repo) }, it.repo) : null,
          ),
        )

      const list = type === 'repositories'
        ? results.map(repoRow)
        : type === 'issues'
          ? results.map(issueRow)
          : type === 'users'
            ? results.map(userRow)
            : results.map(codeRow)

      return div(null,
        h('div', { className: 'ghc-tabs' },
          tabs.map(([key, label]) =>
            h('button', {
              key,
              className: 'ghc-tab' + (type === key ? ' active' : ''),
              onClick: () => { setType(key); onSearch(query, 1, key) },
            }, label),
          ),
        ),
        error ? div({ className: 'ghc-error' }, error) : null,
        loading && !results.length ? h('div', { className: 'ghc-loading' }, '搜索中…') : null,
        (type === 'repositories' ? results.length : results.length) ? list : null,
        results.length && !loading && total > results.length
          ? h('div', { className: 'ghc-sec' },
              h('button', { className: 'ghc-btn blue', onClick: () => onLoadMore(query, page + 1, type) }, '加载更多'),
            )
          : null,
        !loading && !error && query && !results.length
          ? h('div', { className: 'ghc-empty' }, '没有找到匹配结果，换个关键词或类型试试')
          : null,
        !query && !loading ? h('div', { className: 'ghc-empty' }, '输入关键词后回车，或点右侧「搜索」') : null,
      )
    }

    function Overview({ summary, loading, error, query, setQuery, sort, setSort, vis, setVis, onOpenRepo, onOpenOrg, onRefresh, refreshBusy }) {
      const repos = (summary && summary.repos) || []
      const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        let list = repos.filter((repo) => {
          if (vis === 'private' && !repo.private) return false
          if (vis === 'public' && repo.private) return false
          if (!q) return true
          return repo.fullName.toLowerCase().includes(q) || (repo.description || '').toLowerCase().includes(q)
        })
        list = list.slice()
        if (sort === 'stars') list.sort((x, y) => y.stars - x.stars)
        else if (sort === 'issues') list.sort((x, y) => y.openIssues - x.openIssues)
        else if (sort === 'name') list.sort((x, y) => x.fullName.localeCompare(y.fullName))
        return list
      }, [repos, query, sort, vis])

      const totalStars = repos.reduce((sum, repo) => sum + (repo.stars || 0), 0)
      const totalIssues = repos.reduce((sum, repo) => sum + (repo.openIssues || 0), 0)

      return div(null,
        summary
          ? div({ className: 'ghc-quota' },
              h('span', { className: 'ghc-dot' }),
              span(null, 'API 剩余 ', h('b', null, fmtNum(summary.quota.remaining)), ' / ', fmtNum(summary.quota.limit)),
              span({ className: 'ghc-muted' }, '·'),
              span(null, '★ 合计 ', h('b', null, fmtNum(totalStars))),
              span(null, '未关 issue ', h('b', null, fmtNum(totalIssues))),
            )
          : null,
        error ? div({ className: 'ghc-error' }, error) : null,
        summary
          ? h('div', { className: 'ghc-sec' },
              h('div', { className: 'ghc-sec-title' },
                span(null, '组织'),
                span({ className: 'ghc-muted' }, summary.orgs.length ? summary.orgs.length + ' 个' : '无'),
              ),
              summary.orgs.length
                ? h('div', { className: 'ghc-orgs' }, summary.orgs.map((org) =>
                    h('button', { key: org.login, className: 'ghc-org', title: org.description || org.login, onClick: () => onOpenOrg(org.login) },
                      h(Avatar, { src: org.avatarUrl, login: org.login, size: 16 }),
                      span(null, org.login),
                      org.publicRepos ? span({ className: 'ghc-muted', style: { fontSize: 10.5 } }, org.publicRepos + ' 仓') : null,
                    ),
                  ))
                : h('div', { className: 'ghc-muted', style: { fontSize: 11.5 } }, '还没有加入组织'),
            )
          : null,
        h('div', { className: 'ghc-sec' },
          h('div', { className: 'ghc-sec-title' },
            span(null, '仓库'),
            span({ className: 'ghc-muted' },
              summary
                ? summary.account.publicRepos + ' 公开' + (summary.account.privateRepos ? ' · ' + summary.account.privateRepos + ' 私有' : '')
                : '',
            ),
          ),
          h('div', { className: 'ghc-toolbar' },
            h('input', { className: 'ghc-search', placeholder: '搜索仓库名 / 描述', value: query, onChange: (e) => setQuery(e.target.value) }),
            h('div', { className: 'ghc-row' },
              h('select', { className: 'ghc-select', value: sort, onChange: (e) => setSort(e.target.value) },
                h('option', { value: 'pushed' }, '最近推送'),
                h('option', { value: 'stars' }, '按 star'),
                h('option', { value: 'issues' }, '按 issue 数'),
                h('option', { value: 'name' }, '按名称'),
              ),
              h('div', { className: 'ghc-chips' },
                h('button', { className: 'ghc-chip' + (vis === 'all' ? ' active' : ''), onClick: () => setVis('all') }, '全部'),
                h('button', { className: 'ghc-chip' + (vis === 'public' ? ' active' : ''), onClick: () => setVis('public') }, '公开'),
                h('button', { className: 'ghc-chip' + (vis === 'private' ? ' active' : ''), onClick: () => setVis('private') }, '私有'),
              ),
            ),
          ),
          loading && !summary ? h('div', { className: 'ghc-loading' }, '加载中…') : null,
          summary
            ? (filtered.length
                ? filtered.map((repo) =>
                    h('button', { key: repo.fullName, className: 'ghc-repo', onClick: () => onOpenRepo(repo.fullName) },
                      h('div', { className: 'ghc-repo-top' },
                        span({ className: 'ghc-repo-name' }, repo.fullName),
                        repo.private ? span({ className: 'ghc-badge private' }, '私有') : span({ className: 'ghc-badge public' }, '公开'),
                        repo.archived ? span({ className: 'ghc-badge' }, '归档') : null,
                      ),
                      repo.description ? h('div', { className: 'ghc-repo-desc' }, repo.description) : null,
                  topicsRow(repo),
                      h('div', { className: 'ghc-meta' },
                        span(null, '★ ', h('b', null, fmtNum(repo.stars))),
                        span(null, 'fork ', h('b', null, fmtNum(repo.forks))),
                        span(null, 'issue ', h('b', null, fmtNum(repo.openIssues))),
                        repo.language ? span(null, repo.language) : null,
                        span(null, relTime(repo.pushedAt || repo.updatedAt)),
                      ),
                    ),
                  )
                : h('div', { className: 'ghc-empty' }, '没有匹配的仓库'))
            : null,
        ),
      )
    }


    const CAPSULE_KEY = 'ghc.capsule.on'
    const capsuleEnabled = () => {
      try {
        return localStorage.getItem(CAPSULE_KEY) === '1'
      } catch (error) {
        return false
      }
    }
    const CODE_KEY = 'ghc.code.on'
    const codeEnabled = () => {
      try {
        return localStorage.getItem(CODE_KEY) !== '0'
      } catch (error) {
        return true
      }
    }
    const setCodeEnabled = (on) => {
      try {
        localStorage.setItem(CODE_KEY, on ? '1' : '0')
      } catch (error) {}
      window.dispatchEvent(new Event('ghc-code-change'))
    }

    const setCapsuleEnabled = (on) => {
      try {
        localStorage.setItem(CAPSULE_KEY, on ? '1' : '0')
      } catch (error) {}
      window.dispatchEvent(new Event('ghc-capsule-change'))
    }

    const AUTO_TRANSLATE_NOTIF_KEY = 'ghc.notify.autoTranslate'
    const autoTranslateNotifications = () => {
      try { return localStorage.getItem(AUTO_TRANSLATE_NOTIF_KEY) === '1' } catch (error) { return false }
    }
    const setAutoTranslateNotifications = (on) => {
      try { localStorage.setItem(AUTO_TRANSLATE_NOTIF_KEY, on ? '1' : '0') } catch (error) {}
      window.dispatchEvent(new Event('ghc-notify-autotranslate-change'))
    }

    const DSH_LANGUAGE_LABELS = { zh: '中文', en: 'English', ja: '日本語', es: 'Español', fr: 'Français', de: 'Deutsch', ru: 'Русский', pt: 'Português' }
    const dshLanguage = () => {
      let raw = ''
      try { raw = String(document.documentElement.lang || '') } catch (error) {}
      if (!raw) { try { raw = String(navigator.language || 'en') } catch (error) { raw = 'en' } }
      const lower = String(raw || 'en').toLowerCase()
      if (lower.startsWith('zh')) return 'zh'
      return lower.split('-')[0] || 'en'
    }
    const useDshLanguage = () => {
      const [current, setCurrent] = useState(dshLanguage())
      useEffect(() => {
        const sync = () => {
          const next = dshLanguage()
          setCurrent((prev) => (prev === next ? prev : next))
        }
        sync()
        let observer = null
        if (typeof MutationObserver === 'function') {
          observer = new MutationObserver(sync)
          observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] })
        }
        window.addEventListener('focus', sync)
        return () => {
          if (observer) observer.disconnect()
          window.removeEventListener('focus', sync)
        }
      }, [])
      return current
    }

    function Capsule() {
      const [, setLangTick] = useState(0)

      useEffect(() => {
        const sync = () => setLangTick((tick) => tick + 1)
        window.addEventListener('ghc-lang-change', sync)
        window.addEventListener('storage', sync)
        return () => {
          window.removeEventListener('ghc-lang-change', sync)
          window.removeEventListener('storage', sync)
        }
      }, [])

      const [enabled, setEnabled] = useState(capsuleEnabled())
      const [open, setOpen] = useState(false)
      const [summary, setSummary] = useState(null)
      const [refreshedAt, setRefreshedAt] = useState(0)
      const [now, setNow] = useState(Date.now())
      const [notifData, setNotifData] = useState(null)
      const [error, setError] = useState('')
      const [busy, setBusy] = useState(false)
      const [loggedOut, setLoggedOut] = useState(false)

      useEffect(() => subscribeNotif((snap) => setNotifData(snap.data)), [])
      const [pos, setPos] = useState(() => {
        try {
          return JSON.parse(localStorage.getItem('ghc.capsule.pos') || 'null')
        } catch (e) {
          return null
        }
      })
      const [dragging, setDragging] = useState(false)
      const rootRef = useRef(null)
      const dragRef = useRef(null)
      const movedRef = useRef(false)

      useEffect(() => {
        const sync = () => setEnabled(capsuleEnabled())
        window.addEventListener('ghc-capsule-change', sync)
        window.addEventListener('storage', sync)
        return () => {
          window.removeEventListener('ghc-capsule-change', sync)
          window.removeEventListener('storage', sync)
        }
      }, [])

      useEffect(() => {
        if (!pos) return
        try {
          localStorage.setItem('ghc.capsule.pos', JSON.stringify(pos))
        } catch (e) {}
      }, [pos])

      const load = async () => {
        setBusy(true)
        setError('')
        try {
          const data = await request('/summary?t=' + Date.now())
          setSummary(data)
          window.dispatchEvent(new CustomEvent('ghc-summary-data', { detail: data }))
          const stamp = Date.now()
          setRefreshedAt(stamp)
          setNow(stamp)
          scheduleRefresh()
        } catch (err) {
          setError(err.message)
        } finally {
          setBusy(false)
        }
      }

      useEffect(() => {
        if (!enabled || summary || loggedOut) return
        load()
      }, [enabled, summary, loggedOut])

      useEffect(() => {
        if (!enabled || !open) return
        const id = window.setInterval(() => setNow(Date.now()), 1000)
        return () => window.clearInterval(id)
      }, [enabled, open])

      useEffect(() => {
        if (!enabled) return
        return subscribeRefresh(() => {
          load()
          loadNotifications(true)
        })
      }, [enabled])

      useEffect(() => {
        const onSummary = (event) => {
          if (event && event.detail) { setSummary(event.detail); setLoggedOut(false) }
        }
        const onLogout = () => { setSummary(null); setNotifData(null); setError(''); setOpen(false); setLoggedOut(true) }
        window.addEventListener('ghc-summary-data', onSummary)
        window.addEventListener('ghc-logout', onLogout)
        return () => {
          window.removeEventListener('ghc-summary-data', onSummary)
          window.removeEventListener('ghc-logout', onLogout)
        }
      }, [])

      useEffect(() => {
        if (!enabled) return
        const snap = () => {
          const root = rootRef.current
          if (!root) return
          const rect = root.getBoundingClientRect()
          const margin = 8
          let left = rect.left
          let top = rect.top
          if (rect.left < margin) left = margin
          else if (rect.right > window.innerWidth - margin) left = window.innerWidth - rect.width - margin
          if (rect.top < margin) top = margin
          else if (rect.bottom > window.innerHeight - margin) top = window.innerHeight - rect.height - margin
          if (left === rect.left && top === rect.top) return
          setPos({
            left: Math.max(6, Math.min(window.innerWidth - rect.width - 6, left)),
            top: Math.max(6, Math.min(window.innerHeight - rect.height - 6, top)),
          })
        }
        const raf = window.requestAnimationFrame(snap)
        window.addEventListener('resize', snap)
        let observer = null
        if (typeof window.ResizeObserver === 'function' && rootRef.current) {
          observer = new window.ResizeObserver(snap)
          observer.observe(rootRef.current)
        }
        return () => {
          window.cancelAnimationFrame(raf)
          window.removeEventListener('resize', snap)
          if (observer) observer.disconnect()
        }
      }, [open, enabled])

      const startDrag = (e) => {
        if (e.button !== 0) return
        const root = rootRef.current
        if (!root) return
        const rect = root.getBoundingClientRect()
        dragRef.current = { startX: e.clientX, startY: e.clientY, left: rect.left, top: rect.top, w: rect.width, h: rect.height }
        movedRef.current = false
        setDragging(true)
        const move = (ev) => {
          const d = dragRef.current
          if (!d) return
          const dx = ev.clientX - d.startX
          const dy = ev.clientY - d.startY
          if (Math.abs(dx) + Math.abs(dy) > 3) movedRef.current = true
          setPos({
            left: Math.max(6, Math.min(window.innerWidth - d.w - 6, d.left + dx)),
            top: Math.max(6, Math.min(window.innerHeight - d.h - 6, d.top + dy)),
          })
        }
        const up = () => {
          dragRef.current = null
          setDragging(false)
          window.removeEventListener('pointermove', move)
          window.removeEventListener('pointerup', up)
        }
        window.addEventListener('pointermove', move)
        window.addEventListener('pointerup', up)
        e.preventDefault()
      }

      const guard = (fn) => (e) => {
        if (movedRef.current) {
          movedRef.current = false
          return
        }
        fn(e)
      }

      if (!enabled) return null

      const style = pos
        ? { left: pos.left + 'px', top: pos.top + 'px', right: 'auto', bottom: 'auto' }
        : undefined

      const account = summary && summary.account
      const repos = summary ? summary.repos.slice(0, 4) : []
      const stars = summary ? summary.repos.reduce((sum, repo) => sum + (repo.stars || 0), 0) : 0
      const issues = summary ? summary.repos.reduce((sum, repo) => sum + (repo.openIssues || 0), 0) : 0
      const dragCursor = dragging ? 'grabbing' : 'grab'
      const remain = REFRESH.nextAt ? Math.max(0, Math.ceil((REFRESH.nextAt - now) / 1000)) : 0
      const remainLabel = remain ? Math.floor(remain / 60) + ':' + String(remain % 60).padStart(2, '0') : ''
      const refreshTime = refreshedAt
        ? new Date(refreshedAt).toLocaleTimeString(LANG === 'en' ? 'en-GB' : 'zh-CN', { hour: '2-digit', minute: '2-digit' })
        : '—'
      const metaLeft = LANG === 'en'
        ? 'Updated ' + refreshTime + (remainLabel ? ' · next in ' + remainLabel : '')
        : '上次刷新 ' + refreshTime + (remainLabel ? ' · 下次刷新 ' + remainLabel : '')

      if (!open) {
        return h('div', { className: 'ghc-cap', ref: rootRef, style },
          h('button', {
            className: 'ghc-cap-pill',
            title: 'GitHub 控制台（可拖动）',
            onPointerDown: startDrag,
            onClick: guard(() => setOpen(true)),
            style: { cursor: dragCursor },
          },
            h(GuideIcon, { width: 14, height: 14 }),
            span(null, 'GitHub'),
            summary ? span({ className: 'ghc-muted' }, '★' + stars + ' · ' + summary.repos.length + ' 仓') : null,
            notifData && notifData.unreadCount ? span({ className: 'ghc-cap-unread' }, notifData.unreadCount + ' 未读') : null,
            h('span', { className: 'ghc-cap-dot' }),
          ),
        )
      }

      return h('div', { className: 'ghc-cap', ref: rootRef, style },
        h('div', { className: 'ghc-cap-card' },
          h('div', { className: 'ghc-cap-head', onPointerDown: startDrag, style: { cursor: dragCursor } },
            account ? h('img', { src: account.avatarUrl, alt: account.login, style: { width: 22, height: 22, borderRadius: '50%' } }) : null,
            span({ className: 'ghc-cap-name' }, account ? '@' + account.login : 'GitHub'),
            notifData && notifData.unreadCount
              ? h('button', {
                  className: 'ghc-cap-unread',
                  title: '通知',
                  onPointerDown: (e) => e.stopPropagation(),
                  onClick: () => {
                    try { window.dispatchEvent(new Event('ghc-open-notifications')) } catch (error) {}
                    try { window.__GHC_OPEN_CONSOLE__ && window.__GHC_OPEN_CONSOLE__() } catch (error) {}
                  },
                }, notifData.unreadCount + ' 未读')
              : null,
            h('button', { className: 'ghc-cap-x', title: '最小化', 'aria-label': '最小化', onPointerDown: (e) => e.stopPropagation(), onClick: guard(() => setOpen(false)) }, h(Icon, { name: 'minus', size: 14 })),
          ),
          h('div', { className: 'ghc-cap-stats' },
            h('div', { className: 'ghc-cap-stat' }, h('b', null, summary ? summary.repos.length : '—'), h('span', null, LANG === 'en' ? 'Repos' : '仓库')),
            h('div', { className: 'ghc-cap-stat' }, h('b', null, summary ? stars : '—'), h('span', null, LANG === 'en' ? 'Stars' : 'star')),
            h('div', { className: 'ghc-cap-stat' }, h('b', null, summary ? issues : '—'), h('span', null, LANG === 'en' ? 'Issues' : 'issue')),
          ),
          h('div', { className: 'ghc-cap-meta' },
            span(null, metaLeft),
          ),
          h('div', { className: 'ghc-cap-sec' }, '最近推送'),
          repos.length
            ? repos.map((repo) =>
                h('button', {
                  key: repo.fullName,
                  className: 'ghc-cap-repo',
                  title: repo.fullName,
                  onClick: () => {
                    try { window.dispatchEvent(new CustomEvent('ghc-open-repo', { detail: repo.fullName })) } catch (error) {}
                    try { window.__GHC_OPEN_CONSOLE__ && window.__GHC_OPEN_CONSOLE__() } catch (error) {}
                  },
                },
                  span({ className: 'ghc-cap-repo-name' }, repo.fullName),
                  span({ className: 'ghc-cap-repo-meta' }, '★' + repo.stars),
                ),
              )
            : h('div', { className: 'ghc-muted', style: { fontSize: 11 } }, summary ? '没有仓库' : '加载中…'),
          error ? h('div', { className: 'ghc-cap-err' }, error) : null,
          h('div', { className: 'ghc-cap-actions' },
            h('button', {
              className: 'ghc-btn',
              onClick: refreshNow,
              disabled: busy,
              title: remainLabel ? '距离下次自动刷新 ' + remainLabel : '手动刷新',
            }, busy ? '刷新中…' : '刷新'),
            h('button', { className: 'ghc-btn primary', onClick: () => { try { window.__GHC_OPEN_CONSOLE__ && window.__GHC_OPEN_CONSOLE__() } catch (err) {} } }, '打开控制台'),
            h('button', { className: 'ghc-btn', title: '隐藏胶囊', onClick: () => setCapsuleEnabled(false) }, '隐藏'),
          ),
        ),
      )
    }

    function OrgView({ org, repos, onBack, onOpenRepo, onRefresh, isSelf }) {
      if (!org) {
        return div(null,
          h('button', { className: 'ghc-back', onClick: onBack }, h(Icon, { name: 'back' }), ' 返回仓库列表'),
          h('div', { className: 'ghc-empty' }, '找不到组织信息，刷新试试'),
        )
      }
      return div(null,
        h('button', { className: 'ghc-back', onClick: onBack }, h(Icon, { name: 'back' }), ' 返回仓库列表'),
        h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, margin: '4px 0 2px' } },
          h(Avatar, { src: org.avatarUrl, login: org.login, size: 28 }),
          h('div', { style: { minWidth: 0 } },
            h('div', { className: 'ghc-h2', style: { margin: 0 } }, org.name || org.login),
            h('div', { className: 'ghc-sub' }, '@' + org.login),
          ),
        ),
        org.description ? h('div', { className: 'ghc-desc' }, org.description) : null,
        h('div', { className: 'ghc-pills' },
          h('span', { className: 'ghc-pill' }, '仓库 ', h('b', null, fmtNum(repos.length))),
          org.location ? h('span', { className: 'ghc-pill' }, org.location) : null,
        ),
        h('div', { className: 'ghc-actions' },
          h('button', { className: 'ghc-btn', onClick: () => openExternal(org.url) }, h(Icon, { name: 'ext' }), ' ' + (isSelf ? '在 GitHub 打开' : '打开组织主页')),
          h('button', { className: 'ghc-btn', onClick: onRefresh }, h(Icon, { name: 'refresh' }), ' 刷新'),
        ),
        h('div', { className: 'ghc-sec' },
          h('div', { className: 'ghc-sec-title' }, span(null, '仓库'), span({ className: 'ghc-muted' }, repos.length + ' 个')),
          repos.length
            ? repos.map((repo) =>
                h('button', { key: repo.fullName, className: 'ghc-repo', onClick: () => onOpenRepo(repo.fullName) },
                  h('div', { className: 'ghc-repo-top' },
                    span({ className: 'ghc-repo-name' }, repo.name),
                    repo.private ? span({ className: 'ghc-badge private' }, '私有') : span({ className: 'ghc-badge public' }, '公开'),
                    repo.archived ? span({ className: 'ghc-badge' }, '归档') : null,
                  ),
                  repo.description ? h('div', { className: 'ghc-repo-desc' }, repo.description) : null,
                  topicsRow(repo),
                  h('div', { className: 'ghc-meta' },
                    span(null, '★ ', h('b', null, fmtNum(repo.stars))),
                    span(null, 'issue ', h('b', null, fmtNum(repo.openIssues))),
                    repo.language ? span(null, repo.language) : null,
                    span(null, relTime(repo.pushedAt || repo.updatedAt)),
                  ),
                ),
              )
            : h('div', { className: 'ghc-empty' }, '这个组织下没有可见的仓库'),
        ),
      )
    }

    function ReadmeImage({ src, direct, alt }) {
      const [state, setState] = useState({ url: '', failed: false })
      useEffect(() => {
        if (direct) {
          setState({ url: src, failed: false })
          return undefined
        }
        let alive = true
        let objectUrl = ''
        setState({ url: '', failed: false })
        fetch(src, { headers: { 'x-ghc-client': '1' } }).then(async (response) => {
          if (!response.ok) throw new Error('HTTP ' + response.status)
          const blob = await response.blob()
          if (!alive) return
          objectUrl = URL.createObjectURL(blob)
          setState({ url: objectUrl, failed: false })
        }).catch(() => {
          if (alive) setState({ url: '', failed: true })
        })
        return () => {
          alive = false
          if (objectUrl) URL.revokeObjectURL(objectUrl)
        }
      }, [src, direct])
      if (state.failed) return h('span', { className: 'ghc-md-img' }, '[图片加载失败: ' + (alt || '图片') + ']')
      if (!state.url) return h('span', { className: 'ghc-md-img' }, '[图片: ' + (alt || '加载中…') + ']')
      return h('img', { className: 'ghc-md-img-el', src: state.url, alt: alt || '', loading: 'lazy' })
    }

    function Markdown({ text, onLink, resolveImage }) {
      const source = String(text || '').replace(/\r\n?/g, '\n').replace(/<img\b[^>]*>/gi, (tag) => {
        const srcMatch = tag.match(/src\s*=\s*["']([^"']+)["']/i)
        if (!srcMatch) return tag
        const altMatch = tag.match(/alt\s*=\s*["']([^"']*)["']/i)
        return '![' + (altMatch ? altMatch[1] : '') + '](' + srcMatch[1] + ')'
      })
      const lines = source.split('\n')
      const nodes = []
      let i = 0
      const inline = (str, key) => {
        const out = []
        const re = /(\[!\[[^\]\n]*\]\([^)\n]+\)\]\([^)\n]+\)|\*\*[^*\n]+\*\*|\x60[^\x60\n]+\x60|!\[[^\]\n]*\]\([^)\n]+\)|\[[^\]\n]+\]\([^)\n]+\))/g
        let last = 0
        let m
        let k = 0
        while ((m = re.exec(str))) {
          if (m.index > last) out.push(str.slice(last, m.index))
          const tok = m[0]
          if (tok.startsWith('[![')) {
            const lm = tok.match(/^\[!\[([^\]]*)\]\(([^)]+)\)\]\(([^)]+)\)$/)
            if (lm) {
              const imgUrl = lm[2].replace(/\s+["'][^"']*["']\s*$/, '')
              const resolved = resolveImage ? resolveImage(imgUrl) : null
              const inner = resolved
                ? h(ReadmeImage, { key: key + 'li' + k, src: resolved.src, direct: resolved.direct, alt: lm[1] })
                : h('span', { className: 'ghc-md-img' }, '[图片: ' + lm[1] + ']')
              out.push(h('span', { key: key + 'lw' + k++, className: 'ghc-md-linkwrap', title: lm[3], onClick: () => (onLink ? onLink(lm[3]) : openExternal(lm[3])) }, inner))
            } else {
              out.push(tok)
            }
            last = m.index + tok.length
            continue
          }
          if (tok.startsWith('**')) out.push(h('b', { key: key + 'b' + k++ }, tok.slice(2, -2)))
          else if (tok.startsWith('\x60')) out.push(h('code', { key: key + 'c' + k++, className: 'ghc-md-code' }, tok.slice(1, -1)))
          else if (tok.startsWith('![')) {
            const im = tok.match(/^!\[([^\]]*)\]\(([^)]+)\)$/)
            const imgUrl = im ? im[2].replace(/\s+["'][^"']*["']\s*$/, '') : ''
            const altText = im ? im[1] : ''
            const resolved = imgUrl && resolveImage ? resolveImage(imgUrl) : null
            out.push(resolved
              ? h(ReadmeImage, { key: key + 'i' + k++, src: resolved.src, direct: resolved.direct, alt: altText })
              : h('span', { key: key + 'i' + k++, className: 'ghc-md-img' }, '[图片: ' + altText + ']'))
          }
          else {
            const label = tok.slice(1, tok.indexOf(']'))
            const url = tok.slice(tok.indexOf('](') + 2, -1)
            out.push(h('span', { key: key + 'l' + k++, className: 'ghc-link', title: url, onClick: () => (onLink ? onLink(url) : openExternal(url)) }, label || url))
          }
          last = m.index + tok.length
        }
        if (last < str.length) out.push(str.slice(last))
        return out
      }
      while (i < lines.length) {
        const line = lines[i]
        if (/^\s*\x60\x60\x60/.test(line)) {
          const buf = []
          i++
          while (i < lines.length && !/^\s*\x60\x60\x60/.test(lines[i])) { buf.push(lines[i]); i++ }
          i++
          nodes.push(h('pre', { key: 'pre' + nodes.length, className: 'ghc-md-pre' }, buf.join('\n')))
          continue
        }
        const hd = line.match(/^(#{1,4})\s+(.*)$/)
        if (hd) {
          nodes.push(h('div', { key: 'hd' + nodes.length, className: 'ghc-md-h ghc-md-h' + hd[1].length }, inline(hd[2].replace(/\s+#+\s*$/, '').trim(), 'hd' + nodes.length)))
          i++
          continue
        }
        if (/^\s*[-*+]\s+/.test(line)) {
          const items = []
          while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*[-*+]\s+/, '')); i++ }
          nodes.push(h('ul', { key: 'ul' + nodes.length, className: 'ghc-md-ul' }, items.map((it, k) => h('li', { key: k }, inline(it, 'li' + nodes.length + '-' + k)))))
          continue
        }
        if (/^\s*\d+\.\s+/.test(line)) {
          const items = []
          while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*\d+\.\s+/, '')); i++ }
          nodes.push(h('ol', { key: 'ol' + nodes.length, className: 'ghc-md-ul' }, items.map((it, k) => h('li', { key: k }, inline(it, 'oli' + nodes.length + '-' + k)))))
          continue
        }
        if (/^\s*\|.*\|\s*$/.test(line)) {
          const rows = []
          while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) {
            if (!/^\s*\|[\s:|\-]+\|\s*$/.test(lines[i])) rows.push(lines[i].trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()))
            i++
          }
          nodes.push(h('div', { key: 'tb' + nodes.length, className: 'ghc-md-table' }, rows.map((cells, r) => h('div', { key: r, className: 'ghc-md-tr' + (r === 0 ? ' ghc-md-th' : '') }, cells.map((c, ci) => h('span', { key: ci, className: 'ghc-md-td' }, inline(c, 'td' + nodes.length + '-' + r + '-' + ci)))))))
          continue
        }
        if (/^\s*>\s?/.test(line)) {
          const buf = []
          while (i < lines.length && /^\s*>\s?/.test(lines[i])) { buf.push(lines[i].replace(/^\s*>\s?/, '')); i++ }
          nodes.push(h('div', { key: 'bq' + nodes.length, className: 'ghc-md-quote' }, inline(buf.join(' '), 'bq' + nodes.length)))
          continue
        }
        if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) { nodes.push(h('hr', { key: 'hr' + nodes.length, className: 'ghc-md-hr' })); i++; continue }
        if (!line.trim()) { i++; continue }
        const para = [line]
        i++
        while (i < lines.length && lines[i].trim() && !/^\s*\x60\x60\x60|^#{1,4}\s|^\s*[-*+]\s|^\s*\d+\.\s|^\s*>|^\s*\|/.test(lines[i])) { para.push(lines[i]); i++ }
        nodes.push(h('p', { key: 'p' + nodes.length, className: 'ghc-md-p' }, inline(para.join(' '), 'p' + nodes.length)))
      }
      return h('div', { className: 'ghc-markdown' }, nodes)
    }

    function RepoView({ data, loading, error, onBack, onRefresh, onAct, onNewIssue }) {
      const [tab, setTab] = useState('home')
      const [busy, setBusy] = useState('')
      const [showCode, setShowCode] = useState(codeEnabled())
      const loadedRef = useRef('')
      const [parts, setParts] = useState({})
      const [starred, setStarred] = useState(false)
      const [partLoading, setPartLoading] = useState('')
      const [partError, setPartError] = useState('')
      const [readme, setReadme] = useState({ loading: true, text: '', name: '', error: '' })
      const [readmePath, setReadmePath] = useState('')
      const [langTick, setLangTick] = useState(0)

      useEffect(() => {
        const sync = () => setLangTick((tick) => tick + 1)
        window.addEventListener('ghc-lang-change', sync)
        return () => window.removeEventListener('ghc-lang-change', sync)
      }, [])

      useEffect(() => {
        const sync = () => setShowCode(codeEnabled())
        window.addEventListener('ghc-code-change', sync)
        window.addEventListener('storage', sync)
        return () => {
          window.removeEventListener('ghc-code-change', sync)
          window.removeEventListener('storage', sync)
        }
      }, [])
      const [branches, setBranches] = useState([])
      const [branch, setBranch] = useState('')
      const [tree, setTree] = useState(null)
      const [file, setFile] = useState(null)
      const [selectedPath, setSelectedPath] = useState('')
      const [fileLoading, setFileLoading] = useState(false)
      const [fileError, setFileError] = useState('')
      const [treeLoading, setTreeLoading] = useState(false)
      const [treeError, setTreeError] = useState('')
      const repoName = data && data.repo ? data.repo.fullName : ''

      useEffect(() => {
        if (!repoName) return
        const apply = (list) => {
          setBranches(list)
          const def = list.find((b) => b.name === data.repo.defaultBranch) || list[0]
          setBranch(def ? def.name : data.repo.defaultBranch || '')
        }
        const cached = CLIENT_BRANCH_CACHE.get(repoName)
        if (cached && Date.now() - cached.at < CLIENT_CACHE_TTL) {
          apply(cached.data)
          return
        }
        let alive = true
        ;(async () => {
          try {
            const payload = await request('/branches?repo=' + encodeURIComponent(repoName))
            if (!alive) return
            const list = payload.branches || []
            CLIENT_BRANCH_CACHE.set(repoName, { at: Date.now(), data: list })
            apply(list)
          } catch (error) {
            if (alive) setTreeError(error.message)
          }
        })()
        return () => { alive = false }
      }, [repoName])

      const pickReadme = (entries) => {
        if (!Array.isArray(entries)) return null
        const exact = entries.find((e) => e.type === 'file' && /^readme(\.md|\.markdown|\.rst|\.txt|\.org)?$/i.test(e.name || ''))
        if (exact) return exact
        return entries.find((e) => e.type === 'file' && /^readme/i.test(e.name || '')) || null
      }

      const applyReadme = (res, guard, force) => {
        if (guard && !guard()) return
        if (!res || res.failed) {
          setReadme({ loading: false, text: '', name: '', error: 'LOAD_ERROR' })
          return
        }
        if (!res.exists) {
          setReadme({ loading: false, text: '', name: '', error: 'NO_README' })
          return
        }
        const entry = README_CACHE.get(repoName)
        const currentPush = (data.repo && data.repo.pushedAt) || ''
        const freshText = !force && !!(res.text && entry && entry.pushedAt && currentPush && entry.pushedAt === currentPush)
        if (res.tooLarge && !freshText) {
          setReadme({ loading: true, text: '', name: '', error: '' })
          fetchReadme(repoName, (data.repo && data.repo.defaultBranch) || 'main', true).then((full) => {
            if (guard && !guard()) return
            if (!full || full.failed) {
              setReadme({ loading: false, text: '', name: '', error: 'LOAD_ERROR' })
              return
            }
            if (currentPush) setReadmePushedAt(repoName, LANG, '', currentPush)
            setReadme({ loading: false, text: full.text || '', name: full.name || res.name || 'README.md', truncated: !!full.truncated, error: full.binary ? 'BINARY' : '', htmlUrl: full.htmlUrl || res.htmlUrl || '' })
          })
          return
        }
        if (currentPush) setReadmePushedAt(repoName, LANG, '', currentPush)
        setReadme({ loading: false, text: res.text || '', name: res.name || 'README.md', truncated: !!res.truncated, error: res.binary ? 'BINARY' : '', htmlUrl: res.htmlUrl || '' })
      }

      useEffect(() => {
        if (!repoName) return
        let alive = true
        setReadmePath('')
        const cached = README_CACHE.get(repoName)
        const cachedData = cached && cached.data
        const currentPush = (data.repo && data.repo.pushedAt) || ''
        if (cachedData && cachedData.exists && cachedData.text) {
          setReadme({ loading: false, text: cachedData.text || '', name: cachedData.name || 'README.md', truncated: !!cachedData.truncated, error: cachedData.binary ? 'BINARY' : '', htmlUrl: cachedData.htmlUrl || '' })
          if (cached.pushedAt && currentPush && cached.pushedAt === currentPush) {
            return () => { alive = false }
          }
        } else {
          setReadme({ loading: true, text: '', name: '', error: '' })
        }
        fetchReadme(repoName, (data.repo && data.repo.defaultBranch) || 'main').then((res) => applyReadme(res, () => alive))
        return () => { alive = false }
      }, [repoName, langTick])

      const loadReadmeFile = (rawPath) => {
        if (!repoName) return
        let clean = String(rawPath || '').split('#')[0].split('?')[0]
        try { clean = decodeURIComponent(clean) } catch (error) {}
        clean = clean.replace(/^\.\//, '').replace(/^\/+/, '')
        if (!clean) return
        const ref = (data.repo && data.repo.defaultBranch) || 'main'
        const currentPush = (data.repo && data.repo.pushedAt) || ''
        const cacheKey = readmePersistKey(repoName, LANG, clean)
        const persisted = README_PERSIST.get(cacheKey)
        let hit = persisted
        let isDefault = false
        const defEntry = README_CACHE.get(repoName)
        if (defEntry && defEntry.data && defEntry.data.text && defEntry.data.name === clean) {
          hit = { data: defEntry.data, pushedAt: defEntry.pushedAt }
          isDefault = true
        }
        if (hit && hit.data && hit.data.text && hit.pushedAt && currentPush && hit.pushedAt === currentPush) {
          setReadmePath(isDefault ? '' : clean)
          setReadme({ loading: false, text: hit.data.text || '', name: hit.data.name || clean, truncated: !!hit.data.truncated, error: hit.data.binary ? 'BINARY' : '', htmlUrl: hit.data.htmlUrl || '' })
          return
        }
        setReadmePath(clean)
        setReadme({ loading: true, text: '', name: '', error: '' })
        const showLoaded = (doc) => {
          if (currentPush) setReadmePushedAt(repoName, LANG, clean, currentPush)
          setReadme({ loading: false, text: doc.text || '', name: doc.name || clean, truncated: !!doc.truncated, error: doc.binary ? 'BINARY' : '', htmlUrl: doc.htmlUrl || '' })
        }
        fetchReadme(repoName, ref, false, clean).then((res) => {
          if (!res || res.failed) { setReadme({ loading: false, text: '', name: '', error: 'LOAD_ERROR' }); return }
          if (!res.exists) { setReadme({ loading: false, text: '', name: '', error: 'NO_README' }); return }
          if (res.tooLarge) {
            fetchReadme(repoName, ref, true, clean).then((full) => {
              if (!full || full.failed) { setReadme({ loading: false, text: '', name: '', error: 'LOAD_ERROR' }); return }
              showLoaded(full)
            })
            return
          }
          showLoaded(res)
        })
      }

      const openReadmeLink = (url) => {
        if (!url) return
        const href = String(url).trim()
        if (!href) return
        if (/^(https?:)?\/\//i.test(href) || /^mailto:/i.test(href)) { openExternal(href); return }
        if (href.startsWith('#')) return
        const cleanPath = href.split('#')[0].split('?')[0]
        if (!cleanPath) return
        if (/\.(md|markdown|mdx|rst|txt)$/i.test(cleanPath)) { loadReadmeFile(cleanPath); return }
        const rel = cleanPath.replace(/^\.\//, '').replace(/^\/+/, '')
        const branchName = (data.repo && data.repo.defaultBranch) || 'main'
        openExternal(repo.htmlUrl.replace(/\/+$/, '') + '/blob/' + encodeURIComponent(branchName) + '/' + rel.split('/').map(encodeURIComponent).join('/'))
      }

      const resolveReadmeImage = (url) => {
        if (!url) return null
        const href = String(url).trim()
        if (!href) return null
        if (/^data:image\//i.test(href) || /^https?:\/\//i.test(href)) return { src: href, direct: true }
        if (/^(mailto:|#)/i.test(href)) return null
        let clean = href.split('#')[0].split('?')[0]
        try { clean = decodeURIComponent(clean) } catch (error) {}
        const baseDir = readmePath && readmePath.indexOf('/') >= 0 ? readmePath.slice(0, readmePath.lastIndexOf('/') + 1) : ''
        const stack = []
        for (const segment of (baseDir + clean).split('/')) {
          if (!segment || segment === '.') continue
          if (segment === '..') stack.pop()
          else stack.push(segment)
        }
        const imagePath = stack.join('/')
        if (!imagePath) return null
        const branchName = (data.repo && data.repo.defaultBranch) || 'main'
        return { src: API + '/image?repo=' + encodeURIComponent(repoName) + '&ref=' + encodeURIComponent(branchName) + '&path=' + encodeURIComponent(imagePath), direct: false }
      }

      const reloadReadme = () => {
        if (!repoName) return
        if (readmePath) { loadReadmeFile(readmePath); return }
        setReadme({ loading: true, text: '', name: '', error: '' })
        fetchReadme(repoName, (data.repo && data.repo.defaultBranch) || 'main').then((res) => applyReadme(res))
      }

      const backToMainReadme = () => {
        setReadmePath('')
        const cached = README_CACHE.get(repoName)
        if (cached && cached.data && cached.data.exists && cached.data.text) {
          const d = cached.data
          setReadme({ loading: false, text: d.text || '', name: d.name || 'README.md', truncated: !!d.truncated, error: d.binary ? 'BINARY' : '', htmlUrl: d.htmlUrl || '' })
        } else {
          setReadme({ loading: true, text: '', name: '', error: '' })
          fetchReadme(repoName, (data.repo && data.repo.defaultBranch) || 'main').then((res) => applyReadme(res))
        }
      }

      useEffect(() => {
        const onReadme = (event) => {
          if (readmePath) return
          const detail = event && event.detail
          if (!detail || detail.repo !== repoName || !detail.data) return
          const d = detail.data
          if (!d.exists) { setReadme({ loading: false, text: '', name: '', error: 'NO_README' }); return }
          if (d.text) setReadme({ loading: false, text: d.text, name: d.name || 'README.md', truncated: !!d.truncated, error: d.binary ? 'BINARY' : '', htmlUrl: d.htmlUrl || '' })
        }
        window.addEventListener('ghc-readme-data', onReadme)
        return () => window.removeEventListener('ghc-readme-data', onReadme)
      }, [repoName, readmePath])

      const loadPath = async (targetPath, ref, force) => {
        if (!repoName) return
        const useRef = ref || branch
        const key = repoName + '|' + useRef + '|' + (targetPath || '')
        const immutable = /^[0-9a-f]{40}$/i.test(useRef)
        if (!force) {
          const cached = CLIENT_TREE_CACHE.get(key)
          if (cached && (immutable || Date.now() - cached.at < CLIENT_CACHE_TTL)) {
            setTree(cached.data)
            setTreeError('')
            return
          }
        }
        setTreeLoading(true)
        setTreeError('')
        try {
          const payload = await request(
            '/tree?repo=' + encodeURIComponent(repoName) + '&ref=' + encodeURIComponent(useRef) + '&path=' + encodeURIComponent(targetPath || '') + (force ? '&force=1' : ''),
          )
          CLIENT_TREE_CACHE.set(key, { at: Date.now(), data: payload })
          loadedRef.current = useRef
          if (payload.type === 'file') {
            setFile(payload)
            setSelectedPath(payload.path)
          } else {
            setTree(payload)
            setFile(null)
            setSelectedPath('')
          }
        } catch (error) {
          setTreeError(error.message)
        } finally {
          setTreeLoading(false)
        }
      }

      const loadFile = async (targetPath, ref, force) => {
        if (!repoName) return
        const useRef = ref || branch
        const key = repoName + '|' + useRef + '|' + (targetPath || '')
        const immutable = /^[0-9a-f]{40}$/i.test(useRef)
        setSelectedPath(targetPath)
        if (!force) {
          const cached = CLIENT_TREE_CACHE.get(key)
          if (cached && cached.data && cached.data.type === 'file' && (immutable || Date.now() - cached.at < CLIENT_CACHE_TTL)) {
            setFile(cached.data)
            setFileError('')
            return
          }
        }
        setFileLoading(true)
        setFileError('')
        try {
          const payload = await request(
            '/tree?repo=' + encodeURIComponent(repoName) + '&ref=' + encodeURIComponent(useRef) + '&path=' + encodeURIComponent(targetPath || '') + (force ? '&force=1' : ''),
          )
          CLIENT_TREE_CACHE.set(key, { at: Date.now(), data: payload })
          setFile(payload)
        } catch (error) {
          setFileError(error.message)
          setFile(null)
        } finally {
          setFileLoading(false)
        }
      }

      const refreshTree = async () => {
        if (!repoName) return
        try {
          const payload = await request('/branches?repo=' + encodeURIComponent(repoName) + '&force=1')
          const list = payload.branches || []
          CLIENT_BRANCH_CACHE.set(repoName, { at: Date.now(), data: list })
          setBranches(list)
          const sha = (list.find((b) => b.name === branch) || {}).sha || branch
          await loadPath(tree && tree.path ? tree.path : '', sha, true)
          if (selectedPath) await loadFile(selectedPath, sha, true)
        } catch (error) {
          setTreeError(error.message)
        }
      }

      const branchSha = (branches.find((b) => b.name === branch) || {}).sha || ''

      useEffect(() => {
        setParts({})
        setPartLoading('')
        setPartError('')
      }, [repoName])

      const loadPart = async (part, force) => {
        if (!repoName || part === 'files') return
        if (!force && parts[part]) return
        setPartLoading(part)
        setPartError('')
        try {
          const payload = await request('/repo?repo=' + encodeURIComponent(repoName) + '&part=' + part + '&t=' + Date.now())
          const key = part === 'actions' ? 'runs' : part
          setParts((prev) => ({ ...prev, [part]: payload[key] || [] }))
        } catch (error) {
          setPartError(error.message)
        } finally {
          setPartLoading('')
        }
      }

      const actAndReload = async (kind, payload) => {
        await onAct(kind, payload)
        if (tab !== 'files') loadPart(tab, true)
      }

      useEffect(() => {
        if (!repoName) return
        let alive = true
        request('/star?repo=' + encodeURIComponent(repoName))
          .then((payload) => { if (alive) setStarred(!!payload.starred) })
          .catch(() => {})
        return () => { alive = false }
      }, [repoName])

      const toggleStar = async () => {
        const next = !starred
        setStarred(next)
        await onAct('star', { starred: next })
        try {
          const payload = await request('/star?repo=' + encodeURIComponent(repoName))
          setStarred(!!payload.starred)
        } catch (error) {
          /* keep optimistic value */
        }
      }

      const forkRepo = async () => {
        await onAct('fork-repo', {})
      }

      useEffect(() => {
        if (tab !== 'files') loadPart(tab)
      }, [tab, repoName])

      useEffect(() => {
        if (!repoName) return
        const guess = (data.repo && data.repo.defaultBranch) || 'main'
        loadedRef.current = ''
        loadPath('', guess)
      }, [repoName])

      useEffect(() => {
        if (!repoName || !branch) return
        const ref = branchSha || branch
        if (loadedRef.current === ref) return
        if (loadedRef.current === branch) {
          if (branchSha) loadedRef.current = branchSha
          return
        }
        loadPath('', ref)
      }, [repoName, branch, branchSha])

      const run = (name, fn) => async () => {
        setBusy(name)
        try {
          await fn()
        } finally {
          setBusy('')
        }
      }

      if (!data) {
        return div(null,
          h('button', { className: 'ghc-back', onClick: onBack }, h(Icon, { name: 'back' }), ' 返回'),
          loading ? h('div', { className: 'ghc-loading' }, '加载仓库…') : null,
          error ? div({ className: 'ghc-error' }, error) : null,
        )
      }

      const repo = data.repo
      return div(null,
        h('button', { className: 'ghc-back', onClick: onBack }, h(Icon, { name: 'back' }), ' 返回仓库列表'),
        h('div', { className: 'ghc-h2' }, repo.fullName),
        repo.description ? h('div', { className: 'ghc-desc' }, repo.description) : null,
        h('div', { className: 'ghc-pills' },
          h('span', { className: 'ghc-pill' }, '★ ', h('b', null, fmtNum(repo.stars))),
          h('span', { className: 'ghc-pill' }, 'fork ', h('b', null, fmtNum(repo.forks))),
          h('span', { className: 'ghc-pill' }, 'issue ', h('b', null, fmtNum(repo.openIssues))),
          repo.language ? h('span', { className: 'ghc-pill' }, repo.language) : null,
          h('span', { className: 'ghc-pill' }, repo.private ? '私有' : '公开'),
        ),
        topicsRow(repo, 8, 'detail'),
        h('div', { className: 'ghc-actions' },
          h('button', { className: 'ghc-btn blue', onClick: () => openExternal(repo.htmlUrl) }, h(Icon, { name: 'ext' }), ' 打开网页'),
          h('button', { className: 'ghc-btn green', onClick: onNewIssue }, h(Icon, { name: 'issue' }), ' 新建 Issue'),
          h('button', {
            className: 'ghc-btn ' + (starred ? 'green' : 'amber'),
            onClick: run('star', toggleStar),
            title: starred ? '取消 Star' : 'Star',
          }, busy === 'star' ? '处理中…' : h(Icon, { name: starred ? 'star-filled' : 'star' }), LANG === 'en' ? (starred ? ' Starred' : ' Star') : (starred ? ' 已 Star' : ' Star')),
          h('button', { className: 'ghc-btn', onClick: run('fork', forkRepo) }, busy === 'fork' ? '处理中…' : h(Icon, { name: 'branch' }), ' Fork'),
          h('button', { className: 'ghc-btn', onClick: async () => { await onRefresh(); if (tab !== 'files') loadPart(tab, true); fetchReadme(repoName, (data.repo && data.repo.defaultBranch) || 'main').then((res) => applyReadme(res, null, true)) }, disabled: !!busy }, h(Icon, { name: 'refresh' }), ' 刷新'),
        ),
        h('div', { className: 'ghc-tabs' },
          ['home', 'files', 'issues', 'pulls', 'actions', 'commits'].map((key) =>
            h('button', { key, className: 'ghc-tab' + (tab === key ? ' active' : ''), onClick: () => setTab(key) },
              { home: '自述', files: '文件', issues: 'Issues', pulls: 'PR', actions: 'Actions', commits: '提交' }[key],
            ),
          ),
        ),
        tab === 'home'
          ? div(null,
              readme.loading
                ? h('div', { className: 'ghc-loading' }, '加载 README…')
                : readme.error === 'LOAD_ERROR'
                  ? h('div', { className: 'ghc-empty' }, 'README 加载失败', h('button', { className: 'ghc-btn small', style: { marginLeft: 8 }, onClick: reloadReadme }, '重试'))
                  : readme.error && readme.error !== 'NO_README' && readme.error !== 'BINARY'
                    ? h('div', { className: 'ghc-empty' }, readme.error, h('button', { className: 'ghc-btn small', style: { marginLeft: 8 }, onClick: reloadReadme }, '重试'))
                    : readme.text
                      ? h('div', { className: 'ghc-readme-card' },
                          h('div', { className: 'ghc-readme-head' },
                            readmePath ? h('button', { className: 'ghc-btn small', onClick: backToMainReadme }, '← 返回') : null,
                            h(Icon, { name: 'file' }),
                            span({ className: 'ghc-readme-name' }, readme.name || 'README.md'),
                            h('button', { className: 'ghc-btn blue small', style: { marginLeft: 'auto' }, onClick: () => openExternal(repo.htmlUrl) }, '在 GitHub 打开'),
                          ),
                          h(Markdown, { text: readme.text, onLink: openReadmeLink, resolveImage: resolveReadmeImage }),
                          readme.truncated
                            ? h('div', { className: 'ghc-md-more' },
                                span(null, LANG === 'en' ? 'README truncated: showing the first 300,000 characters. ' : '自述过长，仅显示前 30 万字符。'),
                                h('button', { className: 'ghc-link ghc-md-more-link', title: LANG === 'en' ? 'Open the repository page in your browser' : '在浏览器打开仓库首页', onClick: () => openExternal(repo.htmlUrl) }, LANG === 'en' ? 'Open the repository page in browser →' : '打开浏览器查看全文 →'),
                              )
                            : null,
                        )
                      : h('div', { className: 'ghc-empty' }, readme.error === 'BINARY' ? 'README 是二进制文件' : '这个仓库没有 README（自述文件）', h('button', { className: 'ghc-btn small', style: { marginLeft: 8 }, onClick: reloadReadme }, '重新检查')),
            )
          : tab === 'files'
          ? div(null,
              h('div', { className: 'ghc-row', style: { marginBottom: 8 } },
                h(Icon, { name: 'branch' }),
                h('select', {
                  className: 'ghc-select',
                  value: branch,
                  onChange: (e) => { setTree(null); setFile(null); setSelectedPath(''); setBranch(e.target.value) },
                },
                  branches.length
                    ? branches.map((b) => h('option', { key: b.name, value: b.name }, b.name))
                    : h('option', { value: branch }, branch || repo.defaultBranch || 'main'),
                ),
                span({ className: 'ghc-muted', style: { fontSize: 10.5 } }, branches.length ? branches.length + ' 个分支' : ''),
                branchSha ? span({ className: 'ghc-muted', style: { fontSize: 10.5, fontFamily: 'ui-monospace, monospace' } }, branchSha.slice(0, 7)) : null,
                h('button', {
                  className: 'ghc-iconbtn',
                  title: '刷新分支并重新拉取当前目录（Git 节点变了才会重新下载）',
                  onClick: refreshTree,
                }, h(Icon, { name: 'refresh' })),
              ),
              h('div', { className: 'ghc-split' + (showCode ? '' : ' single') },
                h('div', { className: 'ghc-split-left' },
                  h('div', { className: 'ghc-crumbs' },
                    h('button', { className: 'ghc-link', onClick: () => loadPath('', branchSha || branch) }, repo.name),
                    (tree && tree.path ? tree.path.split('/') : []).map((part, index, all) =>
                      h('span', { key: part + index },
                        span({ className: 'ghc-muted' }, ' / '),
                        h('button', { className: 'ghc-link', onClick: () => loadPath(all.slice(0, index + 1).join('/'), branchSha || branch) }, part),
                      ),
                    ),
                  ),
                  treeError ? div({ className: 'ghc-error' }, treeError) : null,
                  treeLoading && !tree ? h('div', { className: 'ghc-loading' }, '加载目录…') : null,
                  tree && tree.type === 'dir'
                    ? (tree.entries.length
                        ? tree.entries.map((entry) =>
                            h('button', {
                              key: entry.path,
                              className: 'ghc-file' + (selectedPath === entry.path ? ' active' : ''),
                              onClick: () => {
                                if (entry.type === 'dir') return loadPath(entry.path, branchSha || branch)
                                const ref = branchSha || branch
                                if (!showCode) {
                                  const url = 'https://github.com/' + repoName + '/blob/' + ref + '/' + entry.path.split('/').map(encodeURIComponent).join('/')
                                  return openExternal(url)
                                }
                                loadFile(entry.path, ref)
                              },
                            },
                              h(Icon, { name: entry.type === 'dir' ? 'folder' : 'file' }),
                              span({ className: 'ghc-file-name' }, entry.name),
                            ),
                          )
                        : h('div', { className: 'ghc-empty' }, '空目录'))
                    : null,
                ),
                h('div', { className: 'ghc-split-right' },
                  fileLoading ? h('div', { className: 'ghc-loading' }, '加载文件…') : null,
                  !fileLoading && fileError ? div({ className: 'ghc-error' }, fileError) : null,
                  !fileLoading && !fileError && file
                    ? div(null,
                        h('div', { className: 'ghc-file-head' },
                          h(Icon, { name: 'file' }),
                          span({ className: 'ghc-file-name', style: { fontWeight: 600 } }, file.name),
                          span({ className: 'ghc-muted', style: { fontSize: 10.5 } }, fmtSize(file.size)),
                          h('button', { className: 'ghc-btn blue small', onClick: () => openExternal(file.htmlUrl) }, '打开网页'),
                          h('button', { className: 'ghc-iconbtn', title: '关闭预览', onClick: () => { setFile(null); setSelectedPath('') } }, h(Icon, { name: 'minus', size: 13 })),
                        ),
                        file.binary
                          ? h('div', { className: 'ghc-empty' }, '二进制文件，无法在面板里预览')
                          : file.tooLarge
                            ? h('div', { className: 'ghc-empty' }, '文件较大（超过 1MB），请在浏览器中查看')
                            : h('pre', { className: 'ghc-code' }, file.truncated ? file.content + '\n\n…（已截断，完整内容请打开网页）' : file.content),
                      )
                    : null,
                  !fileLoading && !fileError && !file
                    ? h('div', { className: 'ghc-empty' }, '点击左侧文件查看内容')
                    : null,
                ),
              ),
            )
          : null,
        partError ? div({ className: 'ghc-error' }, partError) : null,
        tab === 'issues'
          ? (partLoading === 'issues' && !parts.issues
              ? h('div', { className: 'ghc-loading' }, '加载 Issues…')
              : parts.issues && parts.issues.length
              ? parts.issues.map((it) =>
                  h('div', { key: it.number, className: 'ghc-item' },
                    h('div', { className: 'ghc-item-top' },
                      span({ className: 'ghc-num' }, '#' + it.number),
                      span({ className: 'ghc-item-title', onClick: () => openExternal(it.htmlUrl), title: it.title }, it.title),
                    ),
                    h('div', { className: 'ghc-item-meta' },
                      span(null, it.user), span(null, relTime(it.updatedAt)),
                      it.comments ? span(null, '评论 ' + it.comments) : null,
                      it.labels.map((label) => h('span', { key: label, className: 'ghc-label' }, label)),
                      h('button', {
                        className: 'ghc-btn danger small', style: { marginLeft: 'auto' },
                        onClick: () => actAndReload('close-issue', { number: it.number }),
                      }, '关闭'),
                    ),
                  ),
                )
              : h('div', { className: 'ghc-empty' }, '没有打开的 Issue'))
          : null,
        tab === 'pulls'
          ? (partLoading === 'pulls' && !parts.pulls
              ? h('div', { className: 'ghc-loading' }, '加载 PR…')
              : parts.pulls && parts.pulls.length
              ? parts.pulls.map((pr) =>
                  h('div', { key: pr.number, className: 'ghc-item' },
                    h('div', { className: 'ghc-item-top' },
                      span({ className: 'ghc-num' }, '#' + pr.number),
                      span({ className: 'ghc-item-title', onClick: () => openExternal(pr.htmlUrl), title: pr.title }, pr.title),
                    ),
                    h('div', { className: 'ghc-item-meta' },
                      span(null, pr.head + ' → ' + pr.base),
                      span(null, relTime(pr.updatedAt)),
                      pr.draft ? span({ className: 'ghc-label' }, 'draft') : null,
                      h('button', {
                        className: 'ghc-btn purple small', style: { marginLeft: 'auto' },
                        onClick: () => {
                          if (window.confirm(LANG === 'en' ? 'Merge #' + pr.number + '?' : '合并 #' + pr.number + '？')) actAndReload('merge-pr', { number: pr.number, method: 'squash' })
                        },
                      }, '合并'),
                    ),
                  ),
                )
              : h('div', { className: 'ghc-empty' }, '没有打开的 PR'))
          : null,
        tab === 'actions'
          ? (partLoading === 'actions' && !parts.actions
              ? h('div', { className: 'ghc-loading' }, '加载 Actions…')
              : parts.actions && parts.actions.length
              ? parts.actions.map((runItem) =>
                  h('div', { key: runItem.id, className: 'ghc-item' },
                    h('div', { className: 'ghc-item-top' },
                      span({ className: runItem.conclusion === 'success' ? 'ghc-run-ok' : runItem.conclusion === 'failure' ? 'ghc-run-bad' : 'ghc-run-run' }, '●'),
                      span({ className: 'ghc-item-title', onClick: () => openExternal(runItem.htmlUrl) }, runItem.name + ' · ' + runItem.branch),
                    ),
                    h('div', { className: 'ghc-item-meta' },
                      span(null, runItem.status + (runItem.conclusion ? ' / ' + runItem.conclusion : '')),
                      span(null, runItem.event), span(null, relTime(runItem.createdAt)),
                      h('button', {
                        className: 'ghc-btn amber small', style: { marginLeft: 'auto' },
                        onClick: () => actAndReload('rerun', { runId: runItem.id }),
                      }, '重跑'),
                    ),
                  ),
                )
              : h('div', { className: 'ghc-empty' }, '没有 Actions 运行记录'))
          : null,
        tab === 'commits'
          ? (partLoading === 'commits' && !parts.commits
              ? h('div', { className: 'ghc-loading' }, '加载提交…')
              : parts.commits && parts.commits.length
              ? parts.commits.map((commit) =>
                  h('div', { key: commit.sha, className: 'ghc-item' },
                    h('div', { className: 'ghc-item-top' },
                      span({ className: 'ghc-num' }, commit.sha),
                      span({ className: 'ghc-item-title', onClick: () => openExternal(commit.htmlUrl), title: commit.message }, commit.message),
                    ),
                    h('div', { className: 'ghc-item-meta' }, span(null, commit.author), span(null, relTime(commit.date))),
                  ),
                )
              : h('div', { className: 'ghc-empty' }, '没有提交记录'))
          : null,
      )
    }

    function NotificationDetail({ item, translatedTitle, onBack, onOpen, targetLang, autoTrans, showTrans, setShowTrans }) {
      const LN = (zh, en) => (LANG === 'en' ? en : zh)
      const [payload, setPayload] = useState(null)
      const [loading, setLoading] = useState(true)
      const [error, setError] = useState('')
      const [tick, setTick] = useState(0)
      const [dTrans, setDTrans] = useState(null)
      const [dTransBusy, setDTransBusy] = useState(false)
      const [dTransError, setDTransError] = useState('')
      const autoTriedDetail = useRef('')

      useEffect(() => {
        let alive = true
        setLoading(true)
        setError('')
        request('/notification-detail?id=' + encodeURIComponent(item.id) + (tick ? '&force=1' : ''))
          .then((data) => { if (alive) setPayload(data) })
          .catch((issue) => { if (alive) setError(issue && issue.message ? issue.message : String(issue)) })
          .then(() => { if (alive) setLoading(false) })
        return () => { alive = false }
      }, [item.id, tick])

      const detail = payload && payload.detail
      const open = (url) => { if (url) onOpen(url) }
      const detailSegmentInfo = (() => {
        if (!detail) return { segments: [], truncated: false }
        const out = []
        let budget = 16000
        let truncated = false
        const add = (id, text) => {
          if (typeof text !== 'string' || !text.trim() || budget <= 0) return
          let value = text
          if (value.length > 6000) { value = value.slice(0, 6000); truncated = true }
          if (value.length > budget) { value = value.slice(0, budget); truncated = true }
          budget -= value.length
          out.push({ id, text: value })
        }
        add('title', detail.title || item.title || '')
        if (detail.kind === 'issue' || detail.kind === 'pull') {
          add('body', detail.body || '')
          for (const comment of (detail.comments || [])) add('comment-' + comment.id, comment.body || '')
        } else if (detail.kind === 'commit' || detail.kind === 'release') {
          add('body', detail.body || '')
        }
        return { segments: out, truncated }
      })()
      const detailSegments = detailSegmentInfo.segments
      const detailTruncated = detailSegmentInfo.truncated
      const detailSegSig = detailSegments.map((seg) => seg.id + ':' + seg.text).join('\u0001')
      const dTransFresh = !!(dTrans && dTrans.lang === targetLang && dTrans.sig === detailSegSig)
      const dMap = dTransFresh ? dTrans.map : null
      const shownText = (key, original) => (showTrans && dMap && typeof dMap[key] === 'string' ? dMap[key] : original)
      const headingTitle = showTrans
        ? (dMap && dMap.title ? dMap.title : (translatedTitle || (detail && detail.title) || item.title))
        : ((detail && detail.title) || item.title)

      const fetchDetailTranslation = async () => {
        if (dTransBusy || dTransFresh || !detailSegments.length) return dTransFresh
        setDTransError('')
        setDTransBusy(true)
        try {
          const data = await request('/translate-notifications', {
            method: 'POST',
            body: JSON.stringify({ lang: targetLang, items: detailSegments }),
          })
          setDTrans({ lang: targetLang, sig: detailSegSig, map: (data && data.translations) || {} })
          return true
        } catch (issue) {
          setDTransError((LANG === 'en' ? 'Translation failed: ' : '翻译失败：') + (issue && issue.message ? issue.message : String(issue)))
          return false
        } finally {
          setDTransBusy(false)
        }
      }

      const toggleDetailTranslation = async () => {
        if (dTransBusy) return
        if (dTransFresh) {
          setShowTrans(!showTrans)
          return
        }
        const ok = await fetchDetailTranslation()
        if (ok) setShowTrans(true)
      }

      useEffect(() => {
        if (!autoTrans) {
          autoTriedDetail.current = ''
          return
        }
        if (!detail || !detailSegments.length || dTransFresh || dTransBusy) return
        const attempt = targetLang + '|' + detailSegSig
        if (autoTriedDetail.current === attempt) return
        autoTriedDetail.current = attempt
        fetchDetailTranslation()
      }, [autoTrans, targetLang, detailSegSig, dTransFresh, dTransBusy, detail])
      const cardStyle = { border: '1px solid rgba(127,127,127,.18)', borderRadius: 12, padding: '10px 12px', background: 'var(--dsw-alias-bg-layer-1, #fff)', marginBottom: 8 }
      const metaStyle = { fontSize: 11, color: 'var(--dsw-alias-label-secondary, #5B6270)', lineHeight: 1.7 }
      const avatar = (src, login, size) => src
        ? h('img', { src, alt: login || '', style: { width: size || 18, height: size || 18, borderRadius: '50%', flex: 'none' } })
        : null
      const authorLine = (d) => h('div', { style: { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', margin: '4px 0 6px', fontSize: 11.5 } },
        avatar(d.avatarUrl, d.author),
        d.author ? h('strong', null, d.author) : null,
        d.createdAt ? span({ style: metaStyle }, relTime(d.createdAt)) : null,
        d.updatedAt && d.createdAt && d.updatedAt !== d.createdAt ? span({ style: metaStyle }, ' · ' + LN('更新于 ', 'updated ') + relTime(d.updatedAt)) : null,
      )
      const stateLabel = (d) => {
        let state = d.state || d.conclusion || ''
        if (state === 'merged') state = LN('已合并', 'merged')
        else if (state === 'open') state = LN('打开', 'open')
        else if (state === 'closed') state = LN('已关闭', 'closed')
        else if (state === 'failure') state = LN('失败', 'failure')
        else if (state === 'success') state = LN('成功', 'success')
        else if (state === 'cancelled') state = LN('已取消', 'cancelled')
        else if (state === 'in_progress') state = LN('进行中', 'in progress')
        else if (state === 'queued') state = LN('排队中', 'queued')
        else if (state === 'startup_failure') state = LN('启动失败', 'startup failure')
        else if (state === 'timed_out') state = LN('超时', 'timed out')
        else if (state === 'skipped') state = LN('已跳过', 'skipped')
        else if (state === 'cancelled' || state === 'canceled') state = LN('已取消', 'cancelled')
        else if (state === 'neutral') state = LN('中性', 'neutral')
        else if (state === 'action_required') state = LN('需要处理', 'action required')
        else if (state === 'stale') state = LN('已过期', 'stale')
        return state ? h('span', { className: 'ghc-label' }, state) : null
      }
      const header = div(null,
        h('button', { className: 'ghc-back', onClick: onBack }, h(Icon, { name: 'back' }), ' ' + LN('返回通知', 'Back to notifications')),
        h('div', { className: 'ghc-head-row' },
          h('div', { className: 'ghc-h2' }, headingTitle),
          h('div', { className: 'ghc-head-actions' },
            h('button', {
              className: 'ghc-btn small' + (showTrans && dMap ? ' blue' : ''),
              onClick: toggleDetailTranslation,
              disabled: dTransBusy || !detailSegments.length,
              title: LN('使用 DSH 的 AI 接口翻译（会消耗模型用量）', 'Translate with the DSH AI API (consumes model usage)'),
            }, dTransBusy ? LN('翻译中…', 'Translating…') : dTransFresh ? (showTrans ? LN('显示原文', 'Show original') : LN('显示译文', 'Show translation')) : LN('翻译', 'Translate')),
            h('button', { className: 'ghc-btn small', onClick: () => setTick((n) => n + 1), disabled: loading }, loading ? LN('刷新中…', 'Refreshing…') : LN('刷新', 'Refresh')),
            h('button', { className: 'ghc-btn blue small', onClick: () => open((detail && detail.htmlUrl) || item.url) }, LN('在 GitHub 打开', 'Open on GitHub')),
          ),
        ),
        div({ style: { ...metaStyle, marginBottom: 8 } },
          span(null, item.repo),
          item.type ? span(null, ' · ' + item.type) : null,
          item.reason ? span(null, ' · ' + item.reason) : null,
          item.updatedAt ? span(null, ' · ' + relTime(item.updatedAt)) : null,
        ),
        error ? div({ className: 'ghc-error' }, error) : null,
        dTransError ? div({ className: 'ghc-error' }, dTransError) : null,
        showTrans && dMap ? div({ className: 'ghc-muted', style: { fontSize: 11, marginBottom: 6 } }, LN('译文由 DSH 的 AI 接口生成；翻译会消耗模型用量。', 'Translated by the DSH AI API; translation consumes model usage.')) : null,
        showTrans && dMap && detailTruncated ? div({ className: 'ghc-muted', style: { fontSize: 11, marginBottom: 6 } }, LN('内容较长，只翻译了前面的部分。', 'Long content: only the beginning was translated.')) : null,
      )
      if (loading && !detail) return div(null, header, h('div', { className: 'ghc-loading' }, LN('加载通知内容…', 'Loading notification…')))
      if (!detail) return div(null, header, h('div', { className: 'ghc-empty' }, LN('没有内容', 'No content')))

      if (detail.kind === 'issue' || detail.kind === 'pull') {
        const comments = detail.comments || []
        const labels = detail.labels || []
        return div(null, header,
          h('div', { style: cardStyle },
            h('div', { style: { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6 } },
              span({ className: 'ghc-num' }, '#' + detail.number),
              h('strong', { style: { fontSize: 13 } }, shownText('title', detail.title || item.title)),
              detail.draft ? h('span', { className: 'ghc-label' }, 'draft') : null,
              stateLabel(detail),
              ...labels.map((label) => h('span', { key: label, className: 'ghc-label' }, label)),
            ),
            authorLine(detail),
            detail.body
              ? h(Markdown, { text: shownText('body', detail.body), onLink: open })
              : h('div', { className: 'ghc-muted', style: { fontSize: 11 } }, LN('没有描述', 'No description')),
            detail.kind === 'pull' && detail.head
              ? div({ style: { ...metaStyle, marginTop: 6 } }, span(null, detail.head + ' → ' + detail.base), span(null, ' · +' + detail.additions + ' / −' + detail.deletions + ' · ' + detail.changedFiles + ' ' + LN('个文件变更', 'files changed')))
              : null,
          ),
          h('div', { className: 'ghc-sec-title', style: { marginTop: 10 } }, h('span', null, LN('评论', 'Comments') + ' (' + (detail.commentsCount || comments.length) + ')')),
          comments.length
            ? comments.map((comment) => h('div', { key: comment.id, style: cardStyle },
                h('div', { style: { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' } },
                  avatar(comment.avatarUrl, comment.author, 16),
                  h('strong', { style: { fontSize: 11.5 } }, comment.author || 'ghost'),
                  comment.latest ? h('span', { className: 'ghc-label' }, LN('最新', 'latest')) : null,
                  span({ style: metaStyle }, relTime(comment.createdAt)),
                  h('button', { className: 'ghc-btn small', style: { marginLeft: 'auto' }, onClick: () => open(comment.htmlUrl) }, LN('打开', 'Open')),
                ),
                h(Markdown, { text: shownText('comment-' + comment.id, comment.body || ''), onLink: open }),
              ))
            : h('div', { className: 'ghc-empty' }, LN('还没有评论', 'No comments yet')),
        )
      }

      if (detail.kind === 'commit') {
        return div(null, header,
          h('div', { style: cardStyle },
            h('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' } },
              h('strong', null, detail.sha ? detail.sha.slice(0, 10) : ''),
              detail.stats ? span({ style: metaStyle }, '+' + detail.stats.additions + ' / −' + detail.stats.deletions + ' · ' + detail.stats.total + ' ' + LN('变更', 'changes')) : null,
            ),
            authorLine(detail),
            h(Markdown, { text: detail.body ? shownText('body', detail.body) : shownText('title', detail.title || ''), onLink: open }),
          ),
          detail.files && detail.files.length
            ? h('div', { style: cardStyle },
              h('div', { style: { fontWeight: 700, fontSize: 11.5, marginBottom: 4 } }, LN('变更文件', 'Changed files') + ' (' + detail.files.length + ')'),
              detail.files.map((file) => h('div', { key: file.filename, style: { ...metaStyle, display: 'flex', gap: 6, fontSize: 11, padding: '2px 0' } },
                span({ style: { wordBreak: 'break-all' } }, file.filename),
                span({ style: { marginLeft: 'auto', flex: 'none' } }, '+' + file.additions + ' / −' + file.deletions),
              )),
            )
            : null,
        )
      }

      if (detail.kind === 'release') {
        return div(null, header,
          h('div', { style: cardStyle },
            h('div', { style: { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' } },
              h('strong', null, shownText('title', detail.title || detail.tagName)),
              detail.tagName ? span({ className: 'ghc-label' }, detail.tagName) : null,
              detail.prerelease ? h('span', { className: 'ghc-label' }, 'pre-release') : null,
            ),
            authorLine(detail),
            detail.body ? h(Markdown, { text: shownText('body', detail.body), onLink: open }) : h('div', { className: 'ghc-muted', style: { fontSize: 11 } }, LN('没有发布说明', 'No release notes')),
          ),
          detail.assets && detail.assets.length
            ? h('div', { style: cardStyle },
              h('div', { style: { fontWeight: 700, fontSize: 11.5, marginBottom: 4 } }, LN('附件', 'Assets')),
              detail.assets.map((asset) => h('div', { key: asset.name, style: { ...metaStyle, display: 'flex', gap: 6 } },
                span(null, asset.name),
                span({ style: { marginLeft: 'auto' } }, Math.max(1, Math.round((asset.size || 0) / 1024)) + ' KB'),
              )),
            )
            : null,
        )
      }

      if (detail.kind === 'actions') {
        const jobs = detail.jobs || []
        return div(null, header,
          h('div', { style: cardStyle },
            h('div', { style: { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' } },
              h('strong', { style: { fontSize: 13 } }, shownText('title', detail.title || detail.workflowName)),
              stateLabel(detail),
            ),
            div({ style: { ...metaStyle, margin: '4px 0' } },
              span(null, detail.workflowName || ''),
              detail.branch ? span(null, ' · ' + LN('分支 ', 'branch ') + detail.branch) : null,
              detail.event ? span(null, ' · ' + detail.event) : null,
              detail.runNumber ? span(null, ' · #' + detail.runNumber) : null,
            ),
            div({ style: metaStyle },
              detail.updatedAt ? span(null, LN('更新于 ', 'updated ') + relTime(detail.updatedAt)) : null,
              detail.actor ? span(null, ' · @' + detail.actor) : null,
            ),
          ),
          h('div', { className: 'ghc-sec-title', style: { marginTop: 10 } }, h('span', null, LN('任务', 'Jobs') + ' (' + jobs.length + ')')),
          jobs.length
            ? jobs.map((job) => h('div', { key: job.id, style: cardStyle },
                h('div', { style: { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' } },
                  h('strong', { style: { fontSize: 11.5 } }, job.name),
                  job.conclusion ? stateLabel({ conclusion: job.conclusion }) : job.status ? h('span', { className: 'ghc-label' }, job.status) : null,
                  job.htmlUrl ? h('button', { className: 'ghc-btn small', style: { marginLeft: 'auto' }, onClick: () => open(job.htmlUrl) }, LN('打开', 'Open')) : null,
                ),
                job.startedAt ? h('div', { style: metaStyle }, relTime(job.startedAt)) : null,
                job.failedSteps && job.failedSteps.length
                  ? h('div', { style: { ...metaStyle, marginTop: 4, color: 'var(--ghc-red)' } }, h('strong', null, LN('失败步骤：', 'Failed steps: ')), job.failedSteps.join(' · '))
                  : null,
              ))
            : h('div', { className: 'ghc-empty' }, LN('没有任务信息', 'No job information')),
        )
      }

      return div(null, header,
        h('div', { style: cardStyle },
          h('div', { style: { fontWeight: 700, fontSize: 12, marginBottom: 4 } }, shownText('title', detail.title || item.title)),
          h('div', { style: metaStyle }, detail.hint || LN('这类通知没有可在插件内加载的正文，可点右上角「在 GitHub 打开」查看。', 'This notification has no content we can load in the plugin; use Open on GitHub above.')),
        ),
      )
    }
    function NotificationsView({ data, loading, error, onBack, onOpen, onRead, onReadAll, onRefresh }) {
      const items = (data && data.items) || []
      const unread = (data && data.unreadCount) || 0
      const targetLang = useDshLanguage()
      const [autoTrans, setAutoTrans] = useState(autoTranslateNotifications())
      const [trans, setTrans] = useState(null)
      const [showTrans, setShowTrans] = useState(true)
      const [transBusy, setTransBusy] = useState(false)
      const [transError, setTransError] = useState('')
      const [detailItem, setDetailItem] = useState(null)
      const autoTried = useRef('')
      const titleSig = items.map((item) => item.id + ':' + item.title).join('\n')
      const transFresh = !!(trans && trans.lang === targetLang && trans.sig === titleSig)
      const transMap = transFresh ? trans.map : null
      const visibleTransMap = transFresh && showTrans ? trans.map : null

      useEffect(() => {
        const sync = () => setAutoTrans(autoTranslateNotifications())
        window.addEventListener('ghc-notify-autotranslate-change', sync)
        window.addEventListener('storage', sync)
        return () => {
          window.removeEventListener('ghc-notify-autotranslate-change', sync)
          window.removeEventListener('storage', sync)
        }
      }, [])

      const fetchNotificationsTranslation = async () => {
        if (transBusy || transFresh) return transFresh
        if (!items.length) return false
        setTransError('')
        setTransBusy(true)
        try {
          const payload = await request('/translate-notifications', {
            method: 'POST',
            body: JSON.stringify({
              lang: targetLang,
              items: items.map((item) => ({ id: String(item.id), text: String(item.title || '') })),
            }),
          })
          setTrans({ lang: targetLang, sig: titleSig, map: (payload && payload.translations) || {} })
          return true
        } catch (issue) {
          setTransError((LANG === 'en' ? 'Translation failed: ' : '翻译失败：') + (issue && issue.message ? issue.message : String(issue)))
          return false
        } finally {
          setTransBusy(false)
        }
      }

      const toggleNotificationsTranslation = async () => {
        if (transBusy) return
        if (transFresh) {
          setShowTrans(!showTrans)
          return
        }
        const ok = await fetchNotificationsTranslation()
        if (ok) setShowTrans(true)
      }

      useEffect(() => {
        if (!autoTrans) {
          autoTried.current = ''
          return
        }
        if (detailItem || !items.length || transFresh || transBusy) return
        const attempt = targetLang + '|' + titleSig
        if (autoTried.current === attempt) return
        autoTried.current = attempt
        fetchNotificationsTranslation()
      }, [autoTrans, targetLang, titleSig, transFresh, transBusy, detailItem, items.length])

      if (detailItem) {
        return h(NotificationDetail, {
          item: detailItem,
          translatedTitle: transMap && typeof transMap[detailItem.id] === 'string' ? transMap[detailItem.id] : '',
          onBack: () => setDetailItem(null),
          onOpen: onOpen,
          targetLang: targetLang,
          autoTrans: autoTrans,
          showTrans: showTrans,
          setShowTrans: setShowTrans,
        })
      }

      return div(null,
        h('button', { className: 'ghc-back', onClick: onBack }, h(Icon, { name: 'back' }), ' 返回仓库列表'),
        h('div', { className: 'ghc-head-row' },
          h('div', { className: 'ghc-h2' }, '通知'),
          span({ className: 'ghc-muted', style: { fontSize: 11 } }, unread ? unread + ' 条未读' : '没有未读'),
          h('div', { className: 'ghc-head-actions' },
            h('button', {
              className: 'ghc-btn small' + (visibleTransMap ? ' blue' : ''),
              onClick: toggleNotificationsTranslation,
              disabled: transBusy || !items.length,
              title: '使用 DeepSeek Harness 的 AI 接口翻译通知标题（会消耗模型用量）',
            }, transBusy ? '翻译中…' : transFresh ? (showTrans ? '显示原文' : '显示译文') : '翻译'),
            h('button', { className: 'ghc-btn blue small', onClick: onRefresh, disabled: loading }, loading ? '刷新中…' : '刷新'),
            h('button', { className: 'ghc-btn small', onClick: onReadAll, disabled: !unread }, '全部已读'),
          ),
        ),
        error ? div({ className: 'ghc-error' }, error) : null,
        transError ? div({ className: 'ghc-error' }, transError) : null,
        visibleTransMap ? h('div', { className: 'ghc-muted', style: { fontSize: 11, marginBottom: 6 } }, '标题由 DSH 的 AI 接口翻译；翻译会消耗模型用量。') : null,
        loading && !data ? h('div', { className: 'ghc-loading' }, '加载中…') : null,
        items.length
          ? items.map((item) =>
              h('div', { className: 'ghc-notif' + (item.unread ? ' unread' : ''), key: item.id },
                h('span', { className: 'ghc-notif-dot' + (item.unread ? '' : ' read') }),
                h('div', { className: 'ghc-notif-main' },
                  h('div', { className: 'ghc-notif-title', onClick: () => setDetailItem(item), title: visibleTransMap ? item.title : undefined },
                    visibleTransMap && typeof visibleTransMap[item.id] === 'string' ? visibleTransMap[item.id] : item.title),
                  h('div', { className: 'ghc-notif-meta' },
                    span(null, item.repo),
                    item.type ? span(null, ' · ' + item.type) : null,
                    item.reason ? span(null, ' · ' + item.reason) : null,
                    item.updatedAt ? span(null, ' · ' + relTime(item.updatedAt)) : null,
                  ),
                ),
                item.unread ? h('button', { className: 'ghc-btn small', onClick: () => onRead(item.id) }, '已读') : null,
              ),
            )
          : (loading ? null : h('div', { className: 'ghc-empty' }, '没有通知')),
      )
    }

    function LoginGuide({ onConnect }) {
      return div({ className: 'ghc-login-guide' },
        h('div', { className: 'ghc-login-icon' }, h(GuideIcon, { width: 34, height: 34 })),
        h('div', { className: 'ghc-login-title' }, LANG === 'en' ? 'Connect GitHub to get started' : '连接 GitHub，开始使用控制台'),
        h('div', { className: 'ghc-login-desc' }, LANG === 'en'
          ? 'Add a GitHub token and browse repositories, issues / PRs, actions, notifications and READMEs right in the DSH sidebar.'
          : '配置一个 GitHub Token 后，就能在 DSH 右侧栏查看仓库、Issue / PR、Actions、通知和 README，不用切到浏览器。'),
        h('div', { className: 'ghc-login-steps' },
          h('div', null, LANG === 'en' ? '1. Click the button below and paste a GitHub token' : '1. 点击下方按钮，粘贴一个 GitHub Token'),
          h('div', null, LANG === 'en' ? '2. The console verifies it with GitHub, then stores it in the DSH credential store' : '2. 控制台会先向 GitHub 验证，通过后存入 DSH 凭据库'),
          h('div', null, LANG === 'en' ? '3. Your repositories load automatically after saving' : '3. 保存成功后自动加载你的仓库'),
        ),
        h('button', { className: 'ghc-btn purple', onClick: onConnect }, LANG === 'en' ? 'Connect GitHub account' : '连接 GitHub 账号'),
        h('div', { className: 'ghc-login-hint' }, LANG === 'en'
          ? 'The token stays in the DSH credential store, never in the browser. Auto refresh is off while not connected.'
          : 'Token 只保存在 DSH 凭据库，不会交给浏览器。未连接时不会自动刷新。'),
      )
    }

    function Settings({ status, onSaveToken, onRefresh, onLoggedOut, onBack, openTokenModal, onTokenModalOpened }) {
      const [token, setToken] = useState('')
      const [busy, setBusy] = useState(false)
      const [message, setMessage] = useState('')
      const [tokenModal, setTokenModal] = useState(false)
      const [removeConfirm, setRemoveConfirm] = useState(false)
      const [removeBusy, setRemoveBusy] = useState(false)
      const [showCodeOption, setShowCodeOption] = useState(codeEnabled())
      const [refreshMins, setRefreshMins] = useState(refreshMinutes())
      const [autoTranslate, setAutoTranslate] = useState(autoTranslateNotifications())
      const dshLang = useDshLanguage()
      const [versionInfo, setVersionInfo] = useState(null)
      const [versionMsg, setVersionMsg] = useState('')

      useEffect(() => {
        request('/version').then((data) => setVersionInfo(data)).catch(() => {})
      }, [])

      useEffect(() => {
        if (!openTokenModal) return
        setToken('')
        setMessage('')
        setTokenModal(true)
        if (onTokenModalOpened) onTokenModalOpened()
      }, [openTokenModal])

      const checkUpdate = async () => {
        setVersionMsg('')
        try {
          const data = await request('/version')
          setVersionInfo(data)
          if (data.outdated) {
            await request('/reload', { method: 'POST', body: '{}' })
            setVersionMsg('发现新版本 ' + data.diskVersion + '，正在重载…')
            window.setTimeout(() => window.location.reload(), 1500)
          } else {
            setVersionMsg('已是最新版本 ' + (data.version || '—'))
          }
        } catch (error) {
          setVersionMsg(error.message)
        }
      }
      const [cache, setCache] = useState(null)
      const [cacheError, setCacheError] = useState('')
      const [cacheBusy, setCacheBusy] = useState(false)
      const [cacheMsg, setCacheMsg] = useState('')

      useEffect(() => {
        const sync = () => setShowCodeOption(codeEnabled())
        window.addEventListener('ghc-code-change', sync)
        window.addEventListener('storage', sync)
        return () => {
          window.removeEventListener('ghc-code-change', sync)
          window.removeEventListener('storage', sync)
        }
      }, [])

      useEffect(() => {
        let alive = true
        request('/cache')
          .then((data) => {
            if (alive) setCache({ enabled: data.enabled, maxMB: data.maxMB, usedBytes: data.usedBytes || 0, files: data.files || 0 })
          })
          .catch(() => { if (alive) setCacheError('缓存服务需要重启一次 DSH 后生效') })
        return () => { alive = false }
      }, [])

      const saveCache = async (payload) => {
        setCacheBusy(true)
        setCacheMsg('')
        try {
          const data = await request('/cache', { method: 'POST', body: JSON.stringify(payload) })
          setCache({ enabled: data.enabled, maxMB: data.maxMB, usedBytes: data.usedBytes || 0, files: data.files || 0 })
          if (payload.clear === true || payload.enabled === false) clearReadmeCache()
          setCacheMsg('已保存')
        } catch (error) {
          setCacheMsg(error.message)
        } finally {
          setCacheBusy(false)
        }
      }

      const save = async () => {
        if (!token.trim()) { setMessage('请输入 GitHub Token'); return }
        setBusy(true)
        setMessage('')
        try {
          await onSaveToken(token.trim())
          setToken('')
          clearReadmeCache()
          if (onRefresh) onRefresh()
          setMessage('已保存，并验证通过')
          setTokenModal(false)
        } catch (error) {
          setMessage(error.message)
        } finally {
          setBusy(false)
        }
      }

      const removeToken = async () => {
        setRemoveBusy(true)
        setMessage('')
        try {
          await request('/token', { method: 'DELETE' })
          clearReadmeCache()
          if (onLoggedOut) onLoggedOut()
          else if (onRefresh) onRefresh()
          setRemoveConfirm(false)
          setMessage('已退出登录')
        } catch (error) {
          setMessage(error.message)
        } finally {
          setRemoveBusy(false)
        }
      }

      const connected = !!(status && status.connected)
      const source = status && status.source
      const accountRaw = status && status.account
      const accountLogin = typeof accountRaw === 'string' ? accountRaw : (accountRaw && accountRaw.login) || ''

      let readmeCacheCount = 0
      let readmeCacheChars = 0
      try {
        for (const pair of README_PERSIST) {
          const entry = pair[1]
          if (entry && entry.data && entry.data.text) { readmeCacheCount += 1; readmeCacheChars += entry.data.text.length }
        }
      } catch (error) {}

      return div({ className: 'ghc-settings' },
        h('button', { className: 'ghc-back', onClick: onBack },
          h(Icon, { name: 'back' }), ' 返回仓库列表'),

        removeConfirm
          ? h(Modal, {
              title: '退出登录',
              onClose: () => { if (!removeBusy) { setRemoveConfirm(false); setMessage('') } },
              onOk: removeToken,
              okText: '退出登录',
              busy: removeBusy,
              local: true,
            },
              h('div', { className: 'ghc-hint' }, '将退出当前 GitHub 账号：删除 DSH 凭据库中的 Token（dsh-github/token），清空所有缓存并停止自动刷新。之后可以在设置页重新登录。'),
              message ? div({ className: 'ghc-error', style: { fontSize: 11.5 } }, message) : null,
            )
          : null,

        tokenModal
          ? h(Modal, {
              title: connected ? '切换账号' : '设置 GitHub Token',
              onClose: () => { if (!busy) { setTokenModal(false); setToken(''); setMessage('') } },
              onOk: save,
              okText: '保存并验证',
              busy: busy,
              local: true,
            },
              h('div', { className: 'ghc-field' },
                h('label', null, 'GitHub Token'),
                h('input', {
                  className: 'ghc-input',
                  value: token,
                  autoFocus: true,
                  placeholder: 'ghp_… 或 github_pat_…',
                  onChange: (e) => setToken(e.target.value),
                  onKeyDown: (e) => { if (e.key === 'Enter' && token.trim() && !busy) save() },
                }),
              ),
              message ? div({ className: message === '已保存，并验证通过' ? 'ghc-muted' : 'ghc-error', style: { fontSize: 11.5 } }, message) : null,
              h('div', { className: 'ghc-hint' }, 'Token 只保存在 DSH 的 credential store（dsh-github/token），保存前会先调用 GitHub 验证。'),
              h('details', { className: 'ghc-details' },
                h('summary', null, '如何获取 token'),
                h('div', { className: 'ghc-details-body' },
                  '1. 打开 GitHub 的 Fine-grained tokens（推荐）或 Classic tokens；',
                  h('br'),
                  '2. Generate new token，Name 随便填，Expiration 选 90 天；',
                  h('br'),
                  '3. 细粒度选 All repositories，权限 Contents/Issues/Pull requests/Actions 读写 + Metadata 读；',
                  h('br'),
                  '4. 经典 token 勾 repo + workflow；',
                  h('br'),
                  '5. 复制 github_pat_ / ghp_ 开头的字符串粘贴到上面。',
                  h('br'),
                  '注意：token 只显示一次；组织仓库可能需要管理员批准；缺权限会 403。',
                ),
              ),
              h('div', { style: { marginTop: 8 } },
                h('button', { className: 'ghc-btn blue small', onClick: () => openExternal('https://github.com/settings/tokens') }, '打开 GitHub 令牌设置页'),
              ),
            )
          : null,

        h('div', { className: 'ghc-card' },
          h('div', { className: 'ghc-card-title' }, '连接'),
          h('div', { className: 'ghc-field' },
            span({ className: 'ghc-field-label' }, '状态'),
            div({ className: 'ghc-field-body' },
              h('span', { className: 'ghc-dot' + (connected ? '' : ' off') }),
              span(null, connected ? '已连接 @' + accountLogin : '未连接'),
              h('button', { className: 'ghc-btn purple small', onClick: () => { setToken(''); setMessage(''); setTokenModal(true) } }, connected ? '切换账号' : '设置 Token'),
              connected && source === 'credential-store'
                ? h('button', { className: 'ghc-btn danger small', onClick: () => { setMessage(''); setRemoveConfirm(true) } }, '退出登录')
                : null,
            ),
          ),
          message ? div({ className: message === '已保存，并验证通过' ? 'ghc-muted' : 'ghc-error', style: { fontSize: 11.5 } }, message) : null,
          h('div', { className: 'ghc-hint' }, 'Token 存在 DSH 的 credential store（记录 dsh-github/token），不会交给浏览器。'),
        ),

        h('div', { className: 'ghc-card' },
          h('div', { className: 'ghc-card-title' }, '显示'),
          h('div', { className: 'ghc-field' },
            span({ className: 'ghc-field-label' }, '语言'),
            div({ className: 'ghc-field-body' },
              h('select', {
                className: 'ghc-select',
                value: LANG,
                onChange: (e) => setLanguage(e.target.value),
              },
                h('option', { value: 'zh' }, '中文'),
                h('option', { value: 'en' }, 'English'),
              ),
            ),
          ),
          h('div', { className: 'ghc-field' },
            span({ className: 'ghc-field-label' }, '代码预览'),
            div({ className: 'ghc-field-body' },
              h('label', { className: 'ghc-check' },
                h('input', {
                  type: 'checkbox',
                  checked: showCodeOption,
                  onChange: (e) => { setShowCodeOption(e.target.checked); setCodeEnabled(e.target.checked) },
                }),
                span(null, '在文件页显示代码预览'),
              ),
            ),
          ),
          h('div', { className: 'ghc-hint' }, '关闭后文件页只显示列表，点文件直接在浏览器打开。'),
        ),

        h('div', { className: 'ghc-card' },
          h('div', { className: 'ghc-card-title' }, LANG === 'en' ? 'Notification translation' : '通知翻译'),
          h('div', { className: 'ghc-field' },
            span({ className: 'ghc-field-label' }, LANG === 'en' ? 'Auto translate' : '自动翻译通知'),
            div({ className: 'ghc-field-body' },
              h('label', { className: 'ghc-check' },
                h('input', {
                  type: 'checkbox',
                  checked: autoTranslate,
                  onChange: (e) => {
                    const on = e.target.checked
                    setAutoTranslate(on)
                    setAutoTranslateNotifications(on)
                  },
                }),
                span(null, autoTranslate
                  ? (LANG === 'en' ? 'On' : '已开启')
                  : (LANG === 'en' ? 'Off' : '已关闭')),
              ),
            ),
          ),
          h('div', { className: 'ghc-hint' }, LANG === 'en'
            ? 'Only applies to the notification list and notification detail page. When on, notification titles and detail content (bodies and comments) are translated automatically with the AI API in DeepSeek Harness (the current default model). Each translation consumes model usage and may incur corresponding fees.'
            : '仅对通知列表和通知详情页生效。开启后，会自动使用 DeepSeek Harness 中的 AI 接口（当前默认模型）翻译通知标题与详情内容（正文、评论）；翻译会消耗对应的模型用量与费用。'),
          h('div', { className: 'ghc-hint' }, LANG === 'en'
            ? 'Target language follows your DeepSeek Harness language setting (currently ' + (DSH_LANGUAGE_LABELS[dshLang] || dshLang) + ').'
            : '目标语言跟随 DeepSeek Harness 设置中的语言（当前：' + (DSH_LANGUAGE_LABELS[dshLang] || dshLang) + '）。'),
        ),

        h('div', { className: 'ghc-card' },
          h('div', { className: 'ghc-card-title' }, '自动刷新'),
          h('div', { className: 'ghc-field' },
            span({ className: 'ghc-field-label' }, '间隔'),
            div({ className: 'ghc-field-body' },
              h('select', {
                className: 'ghc-select',
                value: String(refreshMins),
                onChange: (e) => {
                  const value = Number(e.target.value)
                  setRefreshMins(value)
                  try { localStorage.setItem('ghc.refresh.mins', String(value)) } catch (error) {}
                  scheduleRefresh()
                },
              },
                [
                  [0, '不自动刷新'],
                  [15, '15 分钟'],
                  [30, '30 分钟'],
                  [60, '1 小时'],
                  [120, '2 小时'],
                ].map((pair) => h('option', { key: pair[0], value: String(pair[0]) }, pair[1])),
              ),
            ),
          ),
          h('div', { className: 'ghc-hint' }, '控制台、悬浮窗和通知共用这个计时器，默认 1 小时；修改后会重置倒计时。'),
        ),

        h('div', { className: 'ghc-card' },
          h('div', { className: 'ghc-card-title' }, '文件缓存'),
          h('div', { className: 'ghc-field' },
            span({ className: 'ghc-field-label' }, '状态'),
            div({ className: 'ghc-field-body' },
              h('span', { className: 'ghc-dot' + (cache && cache.enabled ? '' : ' off') }),
              span(null, cache ? (cache.enabled ? '磁盘缓存已启用' : '磁盘缓存已关闭') : (cacheError || '读取中…')),
              cache ? span({ className: 'ghc-muted' }, '已用 ' + fmtSize(cache.usedBytes) + ' / ' + cache.maxMB + ' MB · ' + cache.files + ' 个文件') : null,
            ),
          ),
          h('div', { className: 'ghc-field' },
            span({ className: 'ghc-field-label' }, '上限'),
            div({ className: 'ghc-field-body' },
              h('input', {
                className: 'ghc-input',
                style: { width: 80 },
                type: 'number',
                min: 20,
                max: 4096,
                value: cache ? cache.maxMB : '',
                disabled: !cache || cacheBusy,
                onChange: (e) => setCache((prev) => (prev ? { ...prev, maxMB: Number(e.target.value) } : prev)),
              }),
              span({ className: 'ghc-muted' }, 'MB'),
              h('button', { className: 'ghc-btn blue small', disabled: !cache || cacheBusy, onClick: () => saveCache({ enabled: cache.enabled, maxMB: cache.maxMB }) }, '保存'),
              h('button', { className: 'ghc-btn danger small', disabled: cacheBusy, onClick: () => saveCache({ clear: true, enabled: cache ? cache.enabled : true, maxMB: cache ? cache.maxMB : 200 }) }, '清理缓存'),
            ),
          ),
          cacheMsg ? div({ className: cacheMsg === '已保存' ? 'ghc-muted' : 'ghc-error', style: { fontSize: 11.5 } }, cacheMsg) : null,
          readmeCacheCount
            ? h('div', { className: 'ghc-hint' }, LANG === 'en'
              ? 'README cache: ' + readmeCacheCount + ' entries (included above; cleared with the cache)'
              : 'README 缓存：' + readmeCacheCount + ' 条（已计入上方用量，清理缓存时一并清除）')
            : null,
          h('div', { className: 'ghc-hint' }, '按 commit SHA 缓存；超过上限自动删除最久未访问的文件；关闭磁盘缓存会清理已有缓存。'),
        ),

        h('div', { className: 'ghc-card' },
          h('div', { className: 'ghc-card-title' }, '关于'),
          h('div', { className: 'ghc-field' },
            span({ className: 'ghc-field-label' }, '版本'),
            div({ className: 'ghc-field-body' },
              span({ className: 'ghc-muted' }, versionInfo ? 'v' + versionInfo.version : '—'),
              h('button', { className: 'ghc-btn blue small', onClick: checkUpdate }, '检查更新'),
              versionInfo && versionInfo.outdated ? span({ className: 'ghc-muted', style: { fontSize: 10.5 } }, '有新版本') : null,
            ),
          ),
          versionMsg ? div({ className: 'ghc-hint' }, versionMsg) : null,
          h('div', { className: 'ghc-field' },
            span({ className: 'ghc-field-label' }, '源码'),
            div({ className: 'ghc-field-body' },
              h('button', { className: 'ghc-btn small', onClick: () => openExternal('https://github.com/no-Lord/dsh-gh-console') }, 'GitHub 仓库'),
              h('button', { className: 'ghc-btn small', onClick: () => openExternal('https://github.com/no-Lord/dsh-gh-console/issues') }, '问题反馈'),
              h('button', { className: 'ghc-btn small', onClick: () => openExternal('https://github.com/no-Lord/dsh-gh-console/releases') }, '更新日志'),
            ),
          ),
          h('div', { className: 'ghc-field' },
            span({ className: 'ghc-field-label' }, '许可证'),
            div({ className: 'ghc-field-body' }, span({ className: 'ghc-muted' }, 'MIT')),
          ),
          h('div', { className: 'ghc-hint' }, '源码和问题反馈都在 GitHub。'),
        ),
      )
    }

    function Panel() {
      ensureStyles()
      const [summary, setSummary] = useState(null)
      const [summaryError, setSummaryError] = useState('')
      const [summaryLoading, setSummaryLoading] = useState(true)
      const [repoName, setRepoName] = useState('')
      const [repoData, setRepoData] = useState(null)
      const [repoLoading, setRepoLoading] = useState(false)
      const [repoError, setRepoError] = useState('')
      const [view, setView] = useState('overview')
      const [tokenIntent, setTokenIntent] = useState(false)
      const [orgLogin, setOrgLogin] = useState('')
      const [repoFrom, setRepoFrom] = useState('overview')
      const [searchQuery, setSearchQuery] = useState('')
      const [searchType, setSearchType] = useState('repositories')
      const [searchResults, setSearchResults] = useState([])
      const [searchTotal, setSearchTotal] = useState(0)
      const [searchPage, setSearchPage] = useState(1)
      const [searchLoading, setSearchLoading] = useState(false)
      const [searchError, setSearchError] = useState('')
      const [status, setStatus] = useState(null)
      const [capsuleOn, setCapsuleOn] = useState(capsuleEnabled())
      const [toast, setToast] = useState(null)
      const [notifSnap, setNotifSnap] = useState({ data: null, loading: false, error: '' })
      const [clock, setClock] = useState(Date.now())
      const isConnected = !!(status && status.connected)

      useEffect(() => {
        const id = window.setInterval(() => setClock(Date.now()), 1000)
        return () => window.clearInterval(id)
      }, [])








      const [, setLangTick] = useState(0)

      useEffect(() => subscribeNotif((snap) => setNotifSnap({ data: snap.data, loading: snap.loading, error: snap.error })), [])

      useEffect(() => {
        const open = () => { setView('notifications'); loadNotifications(true) }
        window.addEventListener('ghc-open-notifications', open)
        return () => window.removeEventListener('ghc-open-notifications', open)
      }, [])

      useEffect(() => {
        const sync = () => setLangTick((tick) => tick + 1)
        window.addEventListener('ghc-lang-change', sync)
        window.addEventListener('storage', sync)
        return () => {
          window.removeEventListener('ghc-lang-change', sync)
          window.removeEventListener('storage', sync)
        }
      }, [])
      const [query, setQuery] = useState('')
      const [sort, setSort] = useState('pushed')
      const [vis, setVis] = useState('all')
      const [modal, setModal] = useState(null)
      const [modalBusy, setModalBusy] = useState(false)
      const [form, setForm] = useState({ owner: '', name: '', description: '', private: false, autoInit: true, title: '', body: '' })
      const [refreshBusy, setRefreshBusy] = useState(false)

      const notify = (text, isError) => {
        setToast({ text, isError: !!isError })
        window.clearTimeout(notify.timer)
        notify.timer = window.setTimeout(() => setToast(null), 6000)
      }

      const loadSummary = useCallback(async (force) => {
        setSummaryLoading(true)
        setSummaryError('')
        try {
          const data = await request('/summary' + (force ? '?t=' + Date.now() : ''))
          setSummary(data)
          window.dispatchEvent(new CustomEvent('ghc-summary-data', { detail: data }))
        } catch (error) {
          setSummaryError(error.message)
        } finally {
          setSummaryLoading(false)
        }
      }, [])

      const loadStatus = useCallback(async () => {
        try {
          setStatus(await request('/status?t=' + Date.now()))
        } catch (error) {
          setStatus({ connected: false, source: 'none' })
        }
      }, [])

      useEffect(() => {
        GH_CONNECTED = isConnected
        if (isConnected) {
          scheduleRefresh()
          loadNotifications(true)
          loadSummary(true)
        } else {
          stopRefresh()
        }
      }, [isConnected, loadSummary])

      const loadRepo = useCallback(async (fullName) => {
        setRepoLoading(true)
        setRepoError('')
        try {
          const data = await request('/repo?repo=' + encodeURIComponent(fullName) + '&part=base&t=' + Date.now())
          setRepoData(data)
        } catch (error) {
          setRepoError(error.message)
        } finally {
          setRepoLoading(false)
        }
      }, [])

      const logout = useCallback(() => {
        clearReadmeCache()
        resetNotifStore()
        setSummary(null)
        setSummaryError('')
        setSummaryLoading(false)
        setStatus({ connected: false, source: 'none' })
        setTokenIntent(false)
        setRepoName('')
        setRepoData(null)
        setRepoError('')
        setRepoLoading(false)
        setOrgLogin('')
        setSearchQuery('')
        setSearchResults([])
        setSearchTotal(0)
        setSearchPage(1)
        setSearchError('')
        setView('settings')
        GH_CONNECTED = false
        stopRefresh()
        try { window.dispatchEvent(new Event('ghc-logout')) } catch (error) {}
      }, [])

      useEffect(() => {
        if (!isConnected) return
        return subscribeRefresh(() => {
          loadSummary(true)
          loadNotifications(true)
        })
      }, [isConnected, loadSummary])

      useEffect(() => {
        const onSummary = (event) => {
          if (event && event.detail) {
            setSummary(event.detail)
            setSummaryError('')
            prefetchReadmes(event.detail.repos)
          }
        }
        window.addEventListener('ghc-summary-data', onSummary)
        return () => window.removeEventListener('ghc-summary-data', onSummary)
      }, [])

      useEffect(() => {
        let stopped = false
        const check = async () => {
          try {
            const data = await request('/version')
            if (stopped || !data || !data.outdated) return
            await request('/reload', { method: 'POST', body: '{}' }).catch(() => {})
            window.setTimeout(() => {
              try {
                window.location.reload()
              } catch (error) {
                /* ignore */
              }
            }, 1200)
          } catch (error) {
            /* best-effort */
          }
        }
        check()
        const onFocus = () => { void check() }
        window.addEventListener('focus', onFocus)
        document.addEventListener('visibilitychange', onFocus)
        return () => {
          stopped = true
          window.removeEventListener('focus', onFocus)
          document.removeEventListener('visibilitychange', onFocus)
        }
      }, [])

      const loadSearch = useCallback(async (q, page, type) => {
        const term = String(q || '').trim()
        if (!term) return
        const current = Math.max(1, Number(page) || 1)
        const kind = type || 'repositories'
        setSearchLoading(true)
        setSearchError('')
        setSearchType(kind)
        setView('search')
        try {
          const data = await request('/search?q=' + encodeURIComponent(term) + '&page=' + current + '&type=' + kind)
          setSearchQuery(term)
          setSearchPage(data.page || current)
          setSearchTotal(data.total || 0)
          setSearchResults((prev) => (current > 1 ? [...prev, ...(data.items || [])] : (data.items || [])))
        } catch (error) {
          const message = error && error.code === 'HTTP_404'
            ? '搜索服务还没生效：这里新增了 host 路由，需要完全退出并重开一次 DSH 后可用（重启后本会话还在）。'
            : error.message
          setSearchError(message)
        } finally {
          setSearchLoading(false)
        }
      }, [])

      const submitSearch = () => {
        const term = searchQuery.trim()
        if (!term) return
        setView('search')
        loadSearch(term, 1, searchType)
      }

      useEffect(() => {
        loadStatus()
      }, [loadStatus])

      useEffect(() => {
        const sync = () => setCapsuleOn(capsuleEnabled())
        window.addEventListener('ghc-capsule-change', sync)
        window.addEventListener('storage', sync)
        return () => {
          window.removeEventListener('ghc-capsule-change', sync)
          window.removeEventListener('storage', sync)
        }
      }, [])

      const refresh = async () => {
        setRefreshBusy(true)
        try {
          await loadSummary(true)
          if (view === 'repo' && repoName) await loadRepo(repoName)
          scheduleRefresh()
        } finally {
          setRefreshBusy(false)
        }
      }

      const openRepo = (fullName, from) => {
        setRepoFrom(from || view)
        setRepoName(fullName)
        const known = ((summary && summary.repos) || []).find((item) => item.fullName === fullName)
        setRepoData(known ? { repo: known, quota: (summary && summary.quota) || {}, fetchedAt: Date.now() } : null)
        setView('repo')
        loadRepo(fullName)
      }

      const openOrg = (login) => {
        setOrgLogin(login)
        setView('org')
      }

      useEffect(() => {
        const handler = (event) => {
          const name = event && event.detail
          if (typeof name === 'string' && name) openRepo(name, 'overview')
        }
        window.addEventListener('ghc-open-repo', handler)
        return () => window.removeEventListener('ghc-open-repo', handler)
      }, [summary])

      const act = async (kind, payload) => {
        try {
          const data = await request('/action', {
            method: 'POST',
            body: JSON.stringify({ kind, repo: repoName, ...payload }),
          })
          notify(data.text || '完成')
          loadSummary(true)
        } catch (error) {
          notify(error.message, true)
        }
      }

      const markNotificationRead = async (id) => {
        try {
          await request('/action', { method: 'POST', body: JSON.stringify({ kind: 'read-notification', id }) })
          loadNotifications(true)
        } catch (error) {
          notify(error.message, true)
        }
      }

      const markAllNotificationsRead = async () => {
        try {
          const data = await request('/action', { method: 'POST', body: JSON.stringify({ kind: 'read-all-notifications' }) })
          notify(data.text || '完成')
          loadNotifications(true)
        } catch (error) {
          notify(error.message, true)
        }
      }

      const saveToken = async (token) => {
        const data = await request('/token', { method: 'POST', body: JSON.stringify({ token }) })
        setStatus({ connected: true, source: 'credential-store', account: data.account })
      }

      const openNewIssue = () => {
        setForm({ ...form, title: '', body: '' })
        setModal('issue')
      }

      const openNewRepo = () => {
        setForm({ ...form, owner: '', name: '', description: '', private: false, autoInit: true })
        setModal('repo')
      }

      const toggleCapsule = () => {
        setCapsuleEnabled(!capsuleOn)
        setCapsuleOn(!capsuleOn)
      }

      const submitModal = async () => {
        if (!modal) return
        setModalBusy(true)
        try {
          if (modal === 'issue') {
            if (!form.title.trim()) throw new Error('标题不能为空')
            const data = await request('/action', {
              method: 'POST',
              body: JSON.stringify({ kind: 'create-issue', repo: repoName, title: form.title, body: form.body || '' }),
            })
            notify(data.text || 'Issue 已创建')
            setModal(null)
            loadRepo(repoName)
          } else {
            if (!form.name.trim()) throw new Error('仓库名不能为空')
            const data = await request('/action', {
              method: 'POST',
              body: JSON.stringify({
                kind: 'create-repo',
                name: form.name.trim(),
                owner: form.owner,
                private: !!form.private,
                autoInit: form.autoInit !== false,
                description: form.description || '',
              }),
            })
            notify(data.text || '仓库已创建')
            setModal(null)
            loadSummary(true)
          }
        } catch (error) {
          notify(error.message, true)
        } finally {
          setModalBusy(false)
        }
      }

      const account = summary && summary.account
      const remainSeconds = REFRESH.nextAt ? Math.max(0, Math.ceil((REFRESH.nextAt - clock) / 1000)) : 0
      const remainLabel = remainSeconds ? Math.floor(remainSeconds / 60) + ':' + String(remainSeconds % 60).padStart(2, '0') : ''
      const refreshPill = remainLabel
        ? (LANG === 'en' ? 'Next ' + remainLabel : '下次刷新 ' + remainLabel)
        : (LANG === 'en' ? 'Auto refresh off' : '自动刷新已关闭')

      return h('div', { className: 'ghc-root' },
        h('div', { className: 'ghc-head' },
          account && account.avatarUrl
            ? h('img', { className: 'ghc-avatar', src: account.avatarUrl, alt: account.login, title: '在 GitHub 打开我的主页', style: { cursor: 'pointer' }, onClick: () => openExternal(account.htmlUrl) })
            : h('div', { className: 'ghc-avatar', style: account ? { cursor: 'pointer' } : undefined, onClick: account ? () => openExternal(account.htmlUrl) : undefined }),
          h('div', { className: 'ghc-head-main' },
            account
              ? h('button', { className: 'ghc-title ghc-title-btn', title: '在 GitHub 打开我的主页', onClick: () => openExternal(account.htmlUrl) }, account.name || '@' + account.login)
              : h('div', { className: 'ghc-title' }, 'GitHub 控制台'),
            h('div', { className: 'ghc-sub' },
              account
                ? '@' + account.login + ' · ' + summary.account.publicRepos + ' 公开' + (summary.account.privateRepos ? ' · ' + summary.account.privateRepos + ' 私有' : '') + ' · ' + summary.orgs.length + ' 组织'
                : '账号 / 组织 / 仓库状态',
            ),
          ),
          isConnected
            ? h('span', { className: 'ghc-head-timer', title: '距离下次自动刷新' }, refreshPill)
            : h('span', { className: 'ghc-muted', style: { fontSize: 11, color: 'rgba(255,255,255,.88)' } }, LANG === 'en' ? 'Not connected' : '未登录'),
          isConnected
            ? h('button', {
                className: 'ghc-iconbtn' + (notifSnap.data && notifSnap.data.unreadCount ? ' has-badge' : ''),
                style: { position: 'relative' },
                title: '通知',
                onClick: () => { setView('notifications'); loadNotifications(true) },
              },
                h(Icon, { name: 'bell' }),
                notifSnap.data && notifSnap.data.unreadCount
                  ? h('span', { className: 'ghc-bell-badge' }, notifSnap.data.unreadCount > 99 ? '99+' : String(notifSnap.data.unreadCount))
                  : null,
              )
            : null,
          isConnected
            ? h('button', { className: 'ghc-iconbtn', title: '刷新', onClick: refresh, disabled: refreshBusy }, h(Icon, { name: 'refresh' }))
            : null,
          h('button', { className: 'ghc-iconbtn', title: '设置', onClick: () => setView(view === 'settings' ? 'overview' : 'settings') }, h(Icon, { name: 'gear' })),
        ),
        isConnected
          ? h('div', { className: 'ghc-searchbar' },
          h(Icon, { name: 'search', size: 13 }),
          h('input', {
            className: 'ghc-searchbar-input',
            placeholder: '搜索 GitHub：仓库 / Issue / 用户 / 代码',
            value: searchQuery,
            onChange: (e) => setSearchQuery(e.target.value),
            onKeyDown: (e) => { if (e.key === 'Enter') submitSearch() },
          }),
          h('select', {
            className: 'ghc-searchbar-type',
            value: searchType,
            onChange: (e) => {
              setSearchType(e.target.value)
              if (searchQuery.trim()) loadSearch(searchQuery, 1, e.target.value)
            },
          },
            h('option', { value: 'repositories' }, '仓库'),
            h('option', { value: 'issues' }, 'Issues'),
            h('option', { value: 'users' }, '用户'),
            h('option', { value: 'code' }, '代码'),
          ),
          h('button', { className: 'ghc-btn primary small', onClick: submitSearch, disabled: !searchQuery.trim() || searchLoading }, searchLoading ? '搜索中' : '搜索'),
        )
          : null,
        view === 'overview' && isConnected
          ? h('div', { className: 'ghc-actions-bar' },
              h('button', { className: 'ghc-btn blue', onClick: refresh, disabled: refreshBusy },
                h(Icon, { name: 'refresh' }), refreshBusy ? '刷新中…' : '刷新数据'),
              h('button', { className: 'ghc-btn purple', onClick: openNewRepo }, '＋ 新建仓库'),
              h('button', {
                className: 'ghc-btn ' + (capsuleOn ? 'green' : 'amber'),
                onClick: toggleCapsule,
                title: capsuleOn ? '隐藏右下角悬浮胶囊' : '在右下角显示悬浮胶囊',
              }, capsuleOn ? '◉ 悬浮窗已显示' : '◌ 显示悬浮窗'),
            )
          : null,
        h('div', { className: 'ghc-scroll' },
          view === 'overview' && status && !isConnected
            ? h(LoginGuide, { onConnect: () => { setView('settings'); setTokenIntent(true) } })
            : view === 'notifications'
            ? h(NotificationsView, {
                data: notifSnap.data,
                loading: notifSnap.loading,
                error: notifSnap.error,
                onBack: () => setView('overview'),
                onOpen: (url) => openExternal(url),
                onRead: markNotificationRead,
                onReadAll: markAllNotificationsRead,
                onRefresh: () => loadNotifications(true),
              })
            : view === 'settings'
            ? h(Settings, { status, onSaveToken: saveToken, onRefresh: () => { loadStatus(); loadSummary(true); loadNotifications(true) }, onLoggedOut: logout, onBack: () => setView('overview'), openTokenModal: tokenIntent, onTokenModalOpened: () => setTokenIntent(false) })
            : view === 'search'
              ? h(SearchView, {
                  query: searchQuery,
                  type: searchType,
                  setType: setSearchType,
                  onSearch: (q, pg, t) => loadSearch(q, pg, t),
                  onBack: () => setView('overview'),
                  results: searchResults,
                  total: searchTotal,
                  page: searchPage,
                  loading: searchLoading,
                  error: searchError,
                  onOpenRepo: (fullName) => openRepo(fullName, 'search'),
                  onLoadMore: (q, pg, t) => loadSearch(q, pg, t),
                })
              : view === 'org'
              ? h(OrgView, {
                  org: summary && summary.orgs.find((item) => item.login === orgLogin),
                  repos: summary ? summary.repos.filter((repo) => repo.owner === orgLogin) : [],
                  onBack: () => { setView('overview'); setOrgLogin('') },
                  onOpenRepo: (fullName) => openRepo(fullName, 'org'),
                  onRefresh: refresh,
                })
              : view === 'repo'
              ? h(RepoView, {
                  data: repoData,
                  loading: repoLoading,
                  error: repoError,
                  onBack: () => { setView(repoFrom === 'org' ? 'org' : repoFrom === 'search' ? 'search' : repoFrom === 'me' ? 'me' : 'overview'); setRepoName(''); setRepoData(null) },
                  onRefresh: () => loadRepo(repoName),
                  onAct: act,
                  onNewIssue: openNewIssue,

                })
              : h(Overview, {
                  summary,
                  loading: summaryLoading,
                  error: summaryError,
                  query,
                  setQuery,
                  sort,
                  setSort,
                  vis,
                  setVis,
                  onOpenRepo: (fullName) => openRepo(fullName, 'overview'),
                  onOpenOrg: openOrg,
                  onRefresh: refresh,
                  refreshBusy,
                }),
          toast ? h('div', { className: 'ghc-toast' + (toast.isError ? ' err' : '') }, toast.text) : null,
        ),
        modal === 'issue'
          ? h(Modal, { title: '在 ' + repoName + ' 新建 Issue', onClose: () => setModal(null), onOk: submitModal, okText: '创建', busy: modalBusy },
              h('div', { className: 'ghc-field' }, h('label', null, '标题'),
                h('input', { className: 'ghc-input', value: form.title, onChange: (e) => setForm({ ...form, title: e.target.value }) })),
              h('div', { className: 'ghc-field' }, h('label', null, '正文（可选）'),
                h('textarea', { className: 'ghc-textarea', value: form.body, onChange: (e) => setForm({ ...form, body: e.target.value }) })),
            )
          : null,
        modal === 'repo'
          ? h(Modal, { title: '新建仓库', onClose: () => setModal(null), onOk: submitModal, okText: '创建', busy: modalBusy },
              h('div', { className: 'ghc-field' }, h('label', null, '归属'),
                h('select', { className: 'ghc-select', value: form.owner, onChange: (e) => setForm({ ...form, owner: e.target.value }) },
                  h('option', { value: '' }, '我的账号' + (status && status.account ? '（' + status.account.login + '）' : '')),
                  ((summary && summary.orgs) || []).map((org) => h('option', { key: org.login, value: org.login }, org.login + '（组织）')),
                )),
              h('div', { className: 'ghc-field' }, h('label', null, '仓库名'),
                h('input', { className: 'ghc-input', value: form.name, onChange: (e) => setForm({ ...form, name: e.target.value }) })),
              h('div', { className: 'ghc-field' }, h('label', null, '简介（可选）'),
                h('input', { className: 'ghc-input', value: form.description, onChange: (e) => setForm({ ...form, description: e.target.value }) })),
              h('div', { className: 'ghc-field' },
                h('label', { className: 'ghc-check' },
                  h('input', { type: 'checkbox', checked: form.private, onChange: (e) => setForm({ ...form, private: e.target.checked }) }),
                  span(null, '私有仓库'),
                )),
              h('div', { className: 'ghc-field' },
                h('label', { className: 'ghc-check' },
                  h('input', { type: 'checkbox', checked: form.autoInit, onChange: (e) => setForm({ ...form, autoInit: e.target.checked }) }),
                  span(null, '初始化 README（推送已有项目时建议取消）'),
                )),
            )
          : null,
      )
    }

    function PanelTitle() {
      return h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: 5 } },
        h(GuideIcon, { width: 12, height: 12 }),
        'GitHub 控制台',
      )
    }

    function apply(ctx) {
      ensureStyles()
      let seat
      try {
        seat = ctx.inject(['sidebarRightTabs', 'sidebarRight'], (injected) => {
          const tabs = injected.get('sidebarRightTabs')
          if (!tabs || typeof tabs.register !== 'function') return
          const disposeType = tabs.register({
            id: TAB_ID,
            kind: TAB_ID,
            priority: 'extension',
            title: () => 'GitHub 控制台',
            guide: [{ id: TAB_ID, order: 56, title: () => 'GitHub 控制台', icon: GuideIcon }],
          })
          const right = injected.get('sidebarRight')
          window.__GHC_OPEN_CONSOLE__ = () => {
            try {
              if (right && typeof right.openTab === 'function') right.openTab(TAB_ID)
              if (right && typeof right.isExpanded === 'function' && typeof right.toggleExpanded === 'function' && !right.isExpanded()) right.toggleExpanded()
            } catch (error) {}
          }
          const slots = injected.slots || ctx.slots
          if (!slots) return () => disposeType()
          const disposeBody = slots.inject('sidebar.right.pane.tab', () =>
            slots.register({ name: 'sidebar.right.pane.tab', key: TAB_ID, inject: (sessionId) => ({ sessionId }) }, Panel),
          )
          const disposeTitle = slots.inject('sidebar.right.pane.tab.title', () =>
            slots.register({ name: 'sidebar.right.pane.tab.title', key: TAB_ID }, PanelTitle),
          )
          const disposeCapsule = slots.inject('shell.overlay', () =>
            slots.register({ name: 'shell.overlay', id: 'github-console-capsule', order: 61 }, Capsule),
          )
          let disposed = false
          const dispose = () => {
            if (disposed) return
            disposed = true
            try { disposeCapsule() } catch (error) {}
            try { disposeTitle() } catch (error) {}
            try { disposeBody() } catch (error) {}
            try { disposeType() } catch (error) {}
          }
          if (typeof injected.effect === 'function') {
            injected.effect(() => dispose, 'github-console: native right sidebar tab')
            return
          }
          return dispose
        })
      } catch (error) {
        console.warn('[github-console] 右侧栏注册失败：', error)
      }
      return () => {
        try {
          if (seat && seat.dispose) seat.dispose()
        } catch (error) {}
      }
    }

    return { inject: ['slots'], apply }
  },
})
