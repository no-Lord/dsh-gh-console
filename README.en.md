![GitHub Console](docs/console-banner.png)

# GitHub Console

[![Latest release](https://img.shields.io/github/v/release/no-Lord/dsh-gh-console?style=flat-square)](https://github.com/no-Lord/dsh-gh-console/releases/latest)
![DSH 0.3.x | 0.4.x](https://img.shields.io/badge/DSH-0.3.x%20%7C%200.4.x-4F7CF7?style=flat-square)
![UI in 8 languages](https://img.shields.io/badge/UI-8%20languages-2EA44F?style=flat-square)
[![MIT License](https://img.shields.io/github/license/no-Lord/dsh-gh-console?style=flat-square)](LICENSE)

[简体中文](README.md) · **English**

GitHub Console is a GitHub sidebar plugin for **DeepSeek Harness (DSH)**. It brings the GitHub tasks you do every day — searching repositories, reading code and READMEs, following issues and pull requests, checking Actions, and handling notifications — into the right side of your conversation. Stay in one workspace instead of bouncing between browser tabs.

Search across GitHub, open private repositories with your personal token, browse files and commits in a split view, read issues and pull requests in place, and handle common write actions without leaving DSH. The UI supports 8 languages, and AI translation (powered by DSH) lets you read notifications and READMEs in your own language — manually on demand or automatically per content type. Every translation view has an original/translation switch.

Your token stays in the DSH credential store and is only read by the host, which talks to GitHub on your behalf; the browser never sees it. Code previews are read-only plain text, and writes only happen after an explicit click.

## Quick start

**Requirements**: DSH 0.3.x / 0.4.x (verified on 0.3.0-rc.5 and 0.4.0-rc.1), Node.js >= 22.

### 1. Install

```sh
dsh plugin --profile desktop add github:no-Lord/dsh-gh-console
```

Replace `desktop` with the profile you actually use (`web`, `headless`, ...). **Fully quit and reopen DSH**, then open GitHub Console from the right sidebar guide.

You can also install a prebuilt tarball from the [latest release](https://github.com/no-Lord/dsh-gh-console/releases/latest): copy the tarball URL from the release page and run `dsh plugin --profile desktop add <tarball URL>`. No build step or npm required.

### 2. Connect GitHub

Open **Settings** in the panel header and paste a GitHub Personal Access Token, or run `github_auth login` in a chat session. A new token is validated before it is stored in the DSH credential store.

Suggested scopes: classic tokens need `repo` and `workflow`; fine-grained tokens need Contents, Issues, Pull requests and Actions read/write, plus Metadata read.

### 3. Start using

Open any repository from the overview, or search from the bar at the top. Repository cards open the README tab first. The bell opens notifications, and the gear opens settings (language, auto translate, auto refresh and updates).

### Uninstall the plugin

```sh
dsh plugin --profile desktop remove dsh-gh-console
```


## Screenshots

| Overview | Files / code |
| :---: | :---: |
| <img src="docs/overview.png" width="400" alt="GitHub Console overview"> | <img src="docs/files-split.png" width="400" alt="File tree and code preview"> |

| README | GitHub Actions |
| :---: | :---: |
| <img src="docs/readme.png" width="400" alt="README preview"> | <img src="docs/actions.png" width="400" alt="Workflow runs on main"> |

Screenshots use the Chinese UI; the interface is available in 8 languages.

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
- **README rendering**: uses marked + DOMPurify for GFM Markdown and safe HTML; renders tables, task lists, strikethrough, and the HTML links, picture, details, tables and images common in third-party READMEs. Private-repository image proxying and loading/failure placeholders remain.
- **Issues, PRs & Actions**: view lists and details; create or close issues, comment, merge PRs, re-run CI, and star / unstar repositories.
- **Repository management**: create repositories (personal or organization, public or private).
- **Notifications**: unread badge, in-panel notification details (issue/PR bodies and comments, commits, releases, Actions) and mark-as-read controls.
- **Translation**: manual and automatic translation for notifications and READMEs, an original/translation switch, and the target language follows the UI language.
- **Updates & cache**: check the latest GitHub release; with Auto update on it checks once a day and downloads + reloads a new version automatically (skipped if a local Git worktree has uncommitted changes). README and file data are cached and manageable from Settings.
- **Look & feel**: 8 UI languages, an optional draggable floating capsule in the bottom-right corner, and a configurable auto-refresh interval.

## Permissions & privacy

- The token is stored only in the DSH credential store (`dsh-github/token`) and read by the host; the browser only calls the plugin's own API and never receives the token.
- All 21 `/github-console/api/*` routes require DSH WebServer authentication, with additional same-origin and custom-header checks; write actions use a whitelist.
- Code previews are read-only plain text and never execute repository content; writes happen only after an explicit click.
- Disk cache lives in `~/.dsh/github-console/cache`, keyed by commit SHA, and can be disabled or cleared in Settings.

## Compatibility & known limits

- **DSH**: 0.3.x / 0.4.x (tested on 0.3.0-rc.5 and 0.4.0-rc.1); requires the `sidebarRightTabs` service.
- **Node.js**: >= 22.
- **Platform**: web client (right sidebar tab + optional floating capsule).
- Repository lists return up to the first 100 repositories; issue/PR lists return up to the first 30 items.
- PR merging is squash-only.
- Translation and auto update depend on external services (the DSH AI model and GitHub) and require the relevant model access and network.

## Development & contributing

The plugin consists of two halves and one entry configuration:

- `lib/index.js` — host half: registers WebServer routes, proxies GitHub REST, reads/writes the DSH credential store, and handles translation, caching and updates.
- `client.js` — client half: a `window.__ModuleLoader__` bundle that registers the right-sidebar tab, floating capsule and all UI.
- `cordis.patch.yml` — host plugin entry configuration.

Third-party libraries: marked (MIT) and DOMPurify (Apache-2.0 / MPL-2.0); see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

Issues and PRs are welcome! When reporting a problem, include your DSH version, plugin version and steps to reproduce. If you change UI copy or translations, update all 8 languages.

### Host API routes (developers)

| Method | Path | Description |
|---|---|---|
| GET | `/github-console/api/summary` | Account + organizations + repositories + quota |
| GET | `/github-console/api/repo` | Repository details + issues / pulls / runs / commits |
| GET | `/github-console/api/org` | Organization info + repository list |
| GET | `/github-console/api/search` | Global GitHub search |
| GET | `/github-console/api/branches` | Branch list |
| GET | `/github-console/api/tree` | Directory listing / file content |
| GET/POST | `/github-console/api/cache` | Disk cache status / size, toggle, clear |
| GET | `/github-console/api/notifications` | Notification list |
| POST | `/github-console/api/translate-notifications` | Translate notification text with the DSH AI API |
| POST | `/github-console/api/translate-text` | Translate README / Markdown text with the DSH AI API |
| GET | `/github-console/api/notification-detail` | Load notification details |
| POST | `/github-console/api/action` | Whitelisted write actions |
| GET | `/github-console/api/status` | Connection status |
| GET | `/github-console/api/version` | Current version / local update check |
| POST | `/github-console/api/update` | Check GitHub Releases and apply an update |
| POST | `/github-console/api/reload` | Trigger an HMR reload when local files are newer |
| GET | `/github-console/api/star` | Repository star status |
| GET | `/github-console/api/readme` | Read a README |
| GET | `/github-console/api/image` | Proxy repository images (works for private repos) |
| GET/POST | `/github-console/api/readme-cache` | Read / write the README cache |
| POST | `/github-console/api/token` | Save a token to the credential store |


## License

MIT © [no-Lord](https://github.com/no-Lord). See [LICENSE](LICENSE).
