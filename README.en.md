![GitHub Console](docs/console-banner.png)

[简体中文](README.md) · **English**

Find GitHub repositories, read code, manage issues and check CI in the DeepSeek Harness sidebar — with an 8-language UI and built-in AI translation for notifications and READMEs.

## Highlights in this release

### 🌐 UI in 8 languages

The plugin UI fully supports all 8 DSH languages. Switch in **Settings → Display → Language** and it applies immediately (no restart):

**中文 · English · 日本語 · Español · Français · Deutsch · Русский · Português**

### 🧠 Notification & README translation

- **Notification translation**: the notification list and detail page have Translate / Show original / Show translation controls for titles, detail bodies and comments
- **README translation**: the README view has a one-click Markdown translation that keeps headings, lists, code blocks, links and images; long READMEs are split into paragraphs, translating up to the first 30,000 characters per run
- **Auto translate**: the Settings card has independent Notifications and Repository README options (both off by default)
- **Target language follows the plugin UI language**; translations use the AI API in DeepSeek Harness (the current default model) and consume model usage/fees
- You can switch between original and translation at any time

## Install

Requires DSH 0.3.x / 0.4.0 (verified on 0.3.0-rc.5 and 0.4.0-rc.1) and Node >= 22.

```sh
dsh plugin --profile desktop add github:no-Lord/dsh-gh-console
```

Replace desktop with the profile you actually use (web / headless / ...). Fully quit and reopen DSH afterwards; a "GitHub Console" entry appears in the right sidebar guide.

Or install the prebuilt tarball from the GitHub Release (no build step, no npm):

    dsh plugin --profile desktop add https://github.com/no-Lord/dsh-gh-console/releases/download/v0.1.45/dsh-gh-console-0.1.45.tgz

### Token

No token is hardcoded. The host reads it from the DSH credential store (record dsh-github/token) and never sends it to the browser. Two ways to configure:

- Panel settings (gear icon) -> paste the token -> Save;
- `github_auth login` from a chat session.

Suggested permissions: classic token with repo + workflow; fine-grained with Contents RW, Issues RW, Pull requests RW, Actions RW, Metadata R.

### Uninstall

    dsh plugin --profile desktop remove dsh-gh-console

## Screenshots

| Overview | Files / code |
| :---: | :---: |
| <img src="docs/overview.png" width="400" alt="GitHub Console overview"> | <img src="docs/files-split.png" width="400" alt="File tree and code preview"> |

| README | GitHub Actions |
| :---: | :---: |
| <img src="docs/readme.png" width="400" alt="README preview"> | <img src="docs/actions.png" width="400" alt="Workflow runs on main"> |

<sub>Screenshots show the Chinese UI; the console UI is available in 8 languages.</sub>

## Connecting and signing out

- Logged-out guidance: when GitHub is not connected the overview shows a 「Connect GitHub to get started」 card with three steps and a Connect GitHub account button that opens Settings and the token modal; search bar, action bar, bell and refresh buttons are hidden and the header shows 「未登录」(not connected)
- No auto refresh while logged out: the auto-refresh timer only runs when connected (stopped immediately on logout/disconnect), notification requests are skipped while logged out, and refresh resumes after connecting
- Logout: removing the token acts like a logout — the client clears summary / status / repo detail / search / notifications / capsule / README caches, the header no longer shows the old avatar or username, the capsule is hidden, and the console returns to the disconnected state
- Logout: the Settings status row has a 退出登录 (Log out) button (shown only when connected through the credential store); confirming calls DELETE /github-console/api/token to delete the dsh-github/token record, clears all caches and resets the UI to the disconnected state like a logout (header, capsule, notifications, search, repo data)
- In-console modal: the account modal now overlays only the console panel (no longer the whole DSH window); the "How to get a token" steps and the GitHub tokens button moved inside the modal
- Account modal: the token input is no longer shown inline in Settings; the 切换账号 (Switch account) button next to the status line (设置 Token when not connected) opens a modal for the token. First-time setup and switching accounts share the same modal, which closes and reloads data after validation.
- Replacing the token: a new token is validated against GitHub `/user` before it is saved; on success all caches (summary / repo / tree / notifications / README) are cleared and data is reloaded; a failed validation does not overwrite the old token

## Compatibility

| Item | Version |
|---|---|
| DSH | verified on 0.3.0-rc.5 and 0.4.0-rc.1; declares `engines.dsh: >=0.3.0-rc.3 <0.4.0 \|\| >=0.4.0-rc.1 <0.5.0` (supports 0.3.x and 0.4.0) |
| Node | >= 22 |
| Platform | web client (right sidebar tab + floating capsule) |

## Permissions and security

- All 21 `/github-console/api/*` routes explicitly declare `auth: 'required'`: on DSH 0.3 / 0.4 the WebServer runs connection's `webserver/authorize` admission (Host / Origin / sec-fetch-site + browser credential) before the handler; refused requests get 401/403 and never reach the handler (verified by curl without cookies → 401).
- On top of that, the custom `x-ghc-client: 1` header and a same-origin check for POST actions remain as extra layers.
- The token is read from the DSH credential store (record `dsh-github/token`); the host proxies requests and never exposes it to the browser.
- Reads repos, issues, PRs, commits, actions runs and notifications within the token's visibility.
- Writes happen only after explicit clicks: create issue, comment, close issue, merge PR, re-run, star, create repository, mark notifications read.
- File cache lives in `~/.dsh/github-console/cache`, keyed by commit SHA; it can be cleared or disabled in settings.
- Code preview is plain text; repository content is never executed.

## Features

- Overview: account, public/private repo counts, orgs, API quota, total stars and open issues
- Org page: click an org name to see its profile and repositories
- Global search: a persistent search bar with repositories / issues / users / code, star-sorted, GitHub query syntax such as language:/stars:
- Repository list: local filter, sort by recent push / stars / issues / name, public/private filter, explicit Public/Private badges
- README images: `![alt](path)`, HTML `<img>` tags and badge links render as real images; relative repo paths load through the token-authenticated `/github-console/api/image` proxy (works for private repos, 20 MB per image), external images load directly
- README prefetch scope: panel load / auto refresh prefetches READMEs for all visible repositories; when there are more than 50, only the 50 most recently pushed are prefetched (background, 4 at a time)
- Cache management: README cache entries are also written to the host disk cache (CACHE_ROOT/readme/) and counted in the File cache usage/files; Clear cache or disabling disk cache removes them along with the directory, and the browser local cache is cleared too
- Settings: the card is now titled 自动刷新 (Auto refresh), the Off option is 不自动刷新, and the Refresh now button is gone
- Profile link: clicking the avatar or username at the top left opens your GitHub profile in the browser
- Persistent README cache: READMEs (including language variants like README.zh.md / README.md) are stored in localStorage keyed by repo+language+path, so they show instantly after a page reload, on reopening a repo, or when switching between previously loaded languages
- README cache: loaded READMEs are cached per repo with the repo's pushedAt; reopening an unchanged repo reuses the cache without refetching; manual refresh or a new push triggers a reload; README prefetch no longer wipes cached text for large files
- README languages: when a repo has variants like README.zh.md / README.en.md, the one matching the console language (Chinese / English) is shown by default; switching the console language reloads the matching README
- Inline README switching: relative Markdown links inside the README (e.g. English / 简体中文) load in the panel instead of opening the browser
- Truncation notice: when a README is truncated, the bottom shows "README truncated: showing the first 300,000 characters. Open the full README in browser →" linking to the repository page on GitHub
- Large README: files over 1 MB (e.g. awesome lists) are loaded on demand through the raw endpoint and the first 300k characters are shown
- README cache: opening the panel, auto refresh and manual refresh prefetch READMEs for the first 8 repos plus previously viewed ones; opening a repo shows it instantly and revalidates in the background
- Repository home: opening a repo lands on the Home tab, which loads and renders the README (headings, lists, code, tables, links).
- Repository detail: stats; Files tab with a split view (file/directory list on the left, code preview on the right, click to switch instantly) and branch switcher; Issues; PRs; Actions (re-run); commits
- Fork a repo from the detail page; the Star button now reflects whether you have starred it.
- Actions: create repository (personal or org, private/public), create/close issues, merge PRs, re-run CI, star / unstar (the button reflects whether you have starred the repo), open on GitHub
- Floating capsule (optional): a draggable pill showing repo/star/issue counts; expandable card with recent repos, minimize, hide
- File cache: content-addressed by commit SHA, stored on disk, with a size limit and automatic eviction; configurable in settings
- Notifications: unread badge on the header bell + a notifications view (unread/recent, mark one/all as read), one shared refresh timer (default 1 hour) for console, capsule and notifications; the floating capsule mirrors the unread count
- Auto translate: the Settings card has two independent options, Notifications and Repository README (both off by default), so you can choose which areas are translated automatically. Notifications: titles, bodies and comments in the notification list/detail page; Repository README: the README view (up to the first 30,000 characters per run). Translation uses the AI API in DeepSeek Harness (the current default model), consumes model usage and may incur fees; the target language follows the plugin UI language (Settings → Display → Language)
- Original / translation switch: both the notification list and the notification detail page have a Translate / Show original / Show translation button and share one display state; with auto-translate off the button sends the request only when clicked, and with it on you can still switch back to the original at any time
- Notification details: clicking a notification title opens an in-plugin detail view instead of jumping to GitHub — Issues/PRs load the body, state and up to 12 recent comments; commits load the message and changed files; releases load notes and assets; CheckSuite/WorkflowRun notifications match the recent Actions run, its jobs and failed steps; other types show basic info. Detail bodies and comments can also be translated; the detail header still has an Open on GitHub button
- README translation: the README view has a Translate / Show original / Show translation button; translations use the same DSH AI API/settings as notification translation and follow the plugin UI language. With Settings → Auto translate → Repository README enabled, it translates automatically when a README loads. Long READMEs are chunked by paragraph; up to the first 30,000 characters are translated per run, with a notice. Translation consumes model usage
- README image placeholders: while an image is loading the README shows a loading placeholder (with alt); if loading fails it shows a failure marker (with alt). Applies to both direct external images and images loaded through the plugin proxy
- Updates: Settings → About has a Check for updates button and an Auto update toggle. Check for updates queries the plugin's latest GitHub Release; with Auto update on it checks once a day and downloads + reloads the plugin when a newer version exists. Opening the panel or refocusing the window still checks the local version and hot-reloads. If the plugin directory is a Git worktree with uncommitted changes, auto update skips to avoid overwriting local edits
- Settings: connection status and token source, replace token, where to get a token, cache controls, language switch (all 8 DSH languages: Chinese, English, Japanese, Spanish, French, German, Russian, Portuguese; applied instantly), code preview toggle

## Data and security

- The token lives only in the DSH credential store; the host proxies GitHub and never exposes it to the browser
- Only exact routes under /github-console/* are registered; POST requests are same-origin checked
- The same token is shared with the github_* tools in chat

## Structure

- lib/index.js - host half: webServer routes, GitHub REST proxy, credential store, disk cache
- client.js - client half: a window.__ModuleLoader__ bundle registering the right-sidebar tab and guide entry
- cordis.patch.yml - host plugin insertion

## Routes

| Method | Path | Purpose |
|---|---|---|
| GET | /github-console/api/summary | account + orgs + repos + quota |
| GET | /github-console/api/repo?repo=owner/name | repo detail + issues/pulls/runs/commits |
| GET | /github-console/api/branches?repo=owner/name | branch list |
| GET | /github-console/api/tree?repo=owner/name&ref=&path= | directory listing / file content |
| GET | /github-console/api/search?q=&type= | repositories / issues / users / code search |
| GET | /github-console/api/notifications | unread + recent notifications |
| POST | /github-console/api/translate-notifications | translate notification texts (titles, bodies, comments) with the DSH AI API; target language comes from the plugin UI language, no token involved |
| POST | /github-console/api/translate-text | translate README / Markdown text with the DSH AI API (plain-text response; target language from the plugin UI language) |
| POST | /github-console/api/update | check GitHub Releases for a newer plugin version and apply it (host reloads the plugin) |
| GET | /github-console/api/notification-detail?id= | load notification detail (issue/PR body & comments, commit, release, actions) |
| GET/POST | /github-console/api/cache | disk cache status / limit, toggle, clear |
| POST | /github-console/api/action | allowlisted write actions |
| GET | /github-console/api/status | connection status |
| POST | /github-console/api/token | save token to the credential store |

## Caching

Directories and files are cached by repo | commit SHA | path. Git guarantees that content under one commit never changes, so entries for a given SHA never expire. The branch list uses a short TTL (5 min host / 2 min client), and the refresh button re-resolves the branch head; only a new commit triggers a download.

Disk cache lives in ~/.dsh/github-console/cache; when the configured limit is exceeded the least-recently-used files are evicted. Disabling the disk cache clears existing files automatically.

## Known limits

- Repository list takes up to 100 repos; issues/PRs up to 30 each
- PR merge uses squash
- Requires the sidebarRightTabs service from DSH 0.3.x / 0.4.x (verified on 0.3.0-rc.5 and 0.4.0-rc.1)

## License

MIT, see [LICENSE](LICENSE).
