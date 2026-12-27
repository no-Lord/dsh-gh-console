<p align="center">
  <img src="docs/console-banner.png" alt="GitHub Console" width="100%">
</p>

<h1 align="center">GitHub Console</h1>

<p align="center">
  <a href="https://github.com/no-Lord/dsh-gh-console/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/no-Lord/dsh-gh-console?style=flat-square"></a>
  <img alt="DSH 0.3.x | 0.4.x" src="https://img.shields.io/badge/DSH-0.3.x%20%7C%200.4.x-4F7CF7?style=flat-square">
  <img alt="UI in 8 languages" src="https://img.shields.io/badge/UI-8%20languages-2EA44F?style=flat-square">
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/github/license/no-Lord/dsh-gh-console?style=flat-square"></a>
</p>

<p align="center">
  <a href="README.md">简体中文</a> · <strong>English</strong>
</p>

GitHub Console is a GitHub sidebar plugin for **DeepSeek Harness (DSH)**. It brings the GitHub tasks you do every day — searching repositories, reading code and READMEs, following issues and pull requests, checking Actions, and handling notifications — into the right side of your conversation. Stay in one workspace instead of bouncing between browser tabs.

Search across GitHub, open private repositories with your personal token, browse files and commits in a split view, read issues and pull requests in place, and handle common write actions without leaving DSH. The UI supports 8 languages, and AI translation (powered by DSH) lets you read notifications and READMEs in your own language — manually on demand or automatically per content type. Every translation view has an original/translation switch.

Your token stays in the DSH credential store and is only read by the host, which talks to GitHub on your behalf; the browser never sees it. Code previews are read-only plain text, and writes only happen after an explicit click.

## Quick start

**Requirements**: DSH 0.3.x / 0.4.x (verified on 0.3.0-rc.5 and 0.4.0-rc.1), Node.js >= 22.

### 1. Install

~~~sh
dsh plugin --profile desktop add github:no-Lord/dsh-gh-console
~~~

Replace <code>desktop</code> with the profile you actually use (<code>web</code>, <code>headless</code>, ...). **Fully quit and reopen DSH**, then open GitHub Console from the right sidebar guide.

You can also install a prebuilt tarball from the [latest release](https://github.com/no-Lord/dsh-gh-console/releases/latest): copy the tarball URL from the release page and run <code>dsh plugin --profile desktop add &lt;tarball URL&gt;</code>. No build step or npm required.

### 2. Connect GitHub

Open **Settings** in the panel header and paste a GitHub Personal Access Token, or run <code>github_auth login</code> in a chat session. A new token is validated before it is stored in the DSH credential store.

Suggested scopes: classic tokens need <code>repo</code> and <code>workflow</code>; fine-grained tokens need Contents, Issues, Pull requests and Actions read/write, plus Metadata read.

### 3. Start using

Open any repository from the overview, or search from the bar at the top. Repository cards open the README tab first. The bell opens notifications, and the gear opens settings (language, auto translate, auto refresh and updates).

<details>
<summary>Uninstall the plugin</summary>

~~~sh
dsh plugin --profile desktop remove dsh-gh-console
~~~

</details>

## Screenshots

| Overview | Files / code |
| :---: | :---: |
| <img src="docs/overview.png" width="400" alt="GitHub Console overview"> | <img src="docs/files-split.png" width="400" alt="File tree and code preview"> |

| README | GitHub Actions |
| :---: | :---: |
| <img src="docs/readme.png" width="400" alt="README preview"> | <img src="docs/actions.png" width="400" alt="Workflow runs on main"> |

<sub>Screenshots use the Chinese UI; the interface is available in 8 languages.</sub>

## What's new

This release focuses on using GitHub in the language you are most comfortable with.

### UI in 8 languages

The interface is fully available in all 8 DSH languages: **中文, English, 日本語, Español, Français, Deutsch, Русский, Português**. Switch in **Settings → Display → Language** and it applies instantly, with no restart.

### Notification & README translation

- **Notifications**: the notification list and detail page have Translate / Show original / Show translation controls for titles, detail bodies and comments.
- **README**: one-click Markdown translation that keeps headings, lists, code blocks, links and images; long READMEs are split into paragraphs, translating the first 30,000 characters per run with a notice.
- **Auto translate**: the Settings card has independent Notifications and Repository README options, both off by default; manual translation is always available.
- **Target language** follows the plugin UI language. Translation uses the DSH AI API with the current default model and consumes model usage/fees.

## Features

- **Search & overview**: global GitHub search (repositories, issues, users, code), personal and organization overviews, API quota, sorting and public/private filter.
- **Repository reading**: split file/code preview, branch switching, read-only text previews, issues, pull requests and recent commits; README relative links open inside the panel, and images show loading placeholders or failure markers.
- **Issues, PRs & Actions**: view lists and details; create or close issues, comment, merge PRs, re-run CI, and star / unstar repositories.
- **Repository management**: create repositories (personal or organization, public or private).
- **Notifications**: unread badge, in-panel notification details (issue/PR bodies and comments, commits, releases, Actions) and mark-as-read controls.
- **Translation**: manual and automatic translation for notifications and READMEs, an original/translation switch, and the target language follows the UI language.
- **Updates & cache**: check the latest GitHub release; with Auto update on it checks once a day and downloads + reloads a new version automatically (skipped if a local Git worktree has uncommitted changes). README and file data are cached and manageable from Settings.
- **Look & feel**: 8 UI languages, an optional draggable floating capsule in the bottom-right corner, and a configurable auto-refresh interval.

## Permissions & privacy

- The token is stored only in the DSH credential store (<code>dsh-github/token</code>) and read by the host; the browser only calls the plugin's own API and never receives the token.
- All 21 <code>/github-console/api/*</code> routes require DSH WebServer authentication, with additional same-origin and custom-header checks; write actions use a whitelist.
- Code previews are read-only plain text and never execute repository content; writes happen only after an explicit click.
- Disk cache lives in <code>~/.dsh/github-console/cache</code>, keyed by commit SHA, and can be disabled or cleared in Settings.

## Compatibility & known limits

- **DSH**: 0.3.x / 0.4.x (tested on 0.3.0-rc.5 and 0.4.0-rc.1); requires the <code>sidebarRightTabs</code> service.
- **Node.js**: >= 22.
- **Platform**: web client (right sidebar tab + optional floating capsule).
- Repository lists return up to the first 100 repositories; issue/PR lists return up to the first 30 items.
- PR merging is squash-only.
- Translation and auto update depend on external services (the DSH AI model and GitHub) and require the relevant model access and network.

## Development & contributing

The plugin consists of two halves and one entry configuration:

- <code>lib/index.js</code> — host half: registers WebServer routes, proxies GitHub REST, reads/writes the DSH credential store, and handles translation, caching and updates.
- <code>client.js</code> — client half: a <code>window.__ModuleLoader__</code> bundle that registers the right-sidebar tab, floating capsule and all UI.
- <code>cordis.patch.yml</code> — host plugin entry configuration.

Issues and PRs are welcome! When reporting a problem, include your DSH version, plugin version and steps to reproduce. If you change UI copy or translations, update all 8 languages.

<details>
<summary>Host API routes (developers)</summary>

| Method | Path | Description |
|---|---|---|
| GET | <code>/github-console/api/summary</code> | Account + organizations + repositories + quota |
| GET | <code>/github-console/api/repo</code> | Repository details + issues / pulls / runs / commits |
| GET | <code>/github-console/api/org</code> | Organization info + repository list |
| GET | <code>/github-console/api/search</code> | Global GitHub search |
| GET | <code>/github-console/api/branches</code> | Branch list |
| GET | <code>/github-console/api/tree</code> | Directory listing / file content |
| GET/POST | <code>/github-console/api/cache</code> | Disk cache status / size, toggle, clear |
| GET | <code>/github-console/api/notifications</code> | Notification list |
| POST | <code>/github-console/api/translate-notifications</code> | Translate notification text with the DSH AI API |
| POST | <code>/github-console/api/translate-text</code> | Translate README / Markdown text with the DSH AI API |
| GET | <code>/github-console/api/notification-detail</code> | Load notification details |
| POST | <code>/github-console/api/action</code> | Whitelisted write actions |
| GET | <code>/github-console/api/status</code> | Connection status |
| GET | <code>/github-console/api/version</code> | Current version / local update check |
| POST | <code>/github-console/api/update</code> | Check GitHub Releases and apply an update |
| POST | <code>/github-console/api/reload</code> | Trigger an HMR reload when local files are newer |
| GET | <code>/github-console/api/star</code> | Repository star status |
| GET | <code>/github-console/api/readme</code> | Read a README |
| GET | <code>/github-console/api/image</code> | Proxy repository images (works for private repos) |
| GET/POST | <code>/github-console/api/readme-cache</code> | Read / write the README cache |
| POST | <code>/github-console/api/token</code> | Save a token to the credential store |

</details>

## License

MIT © [no-Lord](https://github.com/no-Lord). See [LICENSE](LICENSE).
