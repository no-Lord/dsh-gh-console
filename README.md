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
  <strong>简体中文</strong> · <a href="README.en.md">English</a>
</p>

GitHub Console 是为 **DeepSeek Harness（DSH）** 设计的 GitHub 侧栏插件。它把日常在 GitHub 网页上完成的动作——搜索仓库、阅读代码和 README、跟进 Issue 与 PR、查看 Actions、处理通知——搬到对话窗口右侧，让你留在同一个工作界面里完成浏览、判断和操作，不必在浏览器标签页之间来回切换。

插件支持 GitHub 全站搜索，也可以用个人 token 访问私有仓库；文件页提供左右分栏的代码预览，README 会按语言变体自动选择并缓存，通知可以在面板内打开完整详情。**界面支持 8 种语言，内置基于 DSH AI 的翻译**：通知与 README 既能手动一键翻译，也能按内容类型分别开启自动翻译，译文和原文随时切换。

Token 只保存在 DSH 的 credential store（凭据库）中，由 host 代为请求 GitHub，不会交给浏览器；代码预览是只读纯文本；写操作只会在你明确点击后发生。

## 快速开始

**环境要求**：DSH 0.3.x / 0.4.x（已在 0.3.0-rc.5、0.4.0-rc.1 验证），Node.js >= 22。

### 1. 安装

~~~sh
dsh plugin --profile desktop add github:no-Lord/dsh-gh-console
~~~

把 <code>desktop</code> 换成你实际使用的 profile（如 <code>web</code>、<code>headless</code>）。安装后**完全退出并重新打开 DSH**，在右侧栏「开始」中打开「GitHub 控制台」。

也可以从 [最新 Release](https://github.com/no-Lord/dsh-gh-console/releases/latest) 下载预构建 tarball 安装：在 Release 页面复制 tarball 地址，再用 <code>dsh plugin --profile desktop add &lt;tarball 地址&gt;</code> 安装，无需构建或 npm。

### 2. 连接 GitHub

打开面板右上角 **设置**，粘贴 GitHub Personal Access Token 并保存；也可以在对话中执行 <code>github_auth login</code>。token 首次连接时会先验证，再存入 DSH 凭据库。

建议权限：经典 token 勾选 <code>repo</code>、<code>workflow</code>；细粒度 token 勾选 Contents、Issues、Pull requests、Actions 的读写，以及 Metadata 只读。

### 3. 开始使用

在概览页打开任意仓库，或从顶部搜索栏查找公开仓库；点击仓库卡片直接进入「自述」页签。右上角铃铛查看通知，齿轮进入设置（语言、自动翻译、自动刷新和更新）。

<details>
<summary>卸载插件</summary>

~~~sh
dsh plugin --profile desktop remove dsh-gh-console
~~~

</details>

## 界面预览

| 仓库概览 | 文件 / 代码分栏 |
| :---: | :---: |
| <img src="docs/overview.png" width="400" alt="GitHub 控制台概览"> | <img src="docs/files-split.png" width="400" alt="左侧文件列表与右侧代码预览"> |

| README | GitHub Actions |
| :---: | :---: |
| <img src="docs/readme.png" width="400" alt="插件仓库的 README"> | <img src="docs/actions.png" width="400" alt="查看 main 分支的 CI 运行记录"> |

## 新版本亮点

这个版本围绕「用你熟悉的语言使用 GitHub」做了两项重点升级。

### 界面支持 8 种语言

插件的界面文案完整支持 DSH 的 8 种语言：**中文、English、日本語、Español、Français、Deutsch、Русский、Português**。在 **设置 → 显示 → 语言** 中切换后立即生效，无需重启。

### 通知与 README 翻译

- **通知**：通知列表和详情页都支持「翻译 / 显示原文 / 显示译文」，可翻译标题、详情正文和评论。
- **README**：自述页可一键翻译 Markdown，保留标题、列表、代码块、链接和图片等格式；长文按段落分块，单次最多翻译前 30,000 字符，超出会给出提示。
- **自动翻译**：设置页「自动翻译」可以分别开启「通知」和「仓库自述」，默认都关闭；也可以随时手动点「翻译」。
- **目标语言**跟随插件界面语言；翻译调用 DeepSeek Harness 的 AI 接口（当前默认模型），会消耗对应的模型用量与费用。

## 功能一览

- **搜索与概览**：GitHub 全站搜索（仓库 / Issues / 用户 / 代码）、个人与组织概览、API 配额、仓库排序与公开/私有筛选。
- **仓库阅读**：文件页左右分栏预览、分支切换、只读文本预览、Issues / PR / 最近提交；README 相对链接在面板内打开，图片加载中显示加载占位、失败有提示。
- **Issue、PR 与 Actions**：查看列表和详情；新建或关闭 Issue、评论、合并 PR、重跑 CI，以及 Star / 取消 Star。
- **仓库管理**：新建仓库（个人或组织、公开或私有）。
- **通知**：未读角标；通知列表与面板内详情（Issue/PR 正文评论、Commit、Release、Actions），支持标记已读。
- **翻译**：通知与 README 的手动/自动翻译，原文/译文随时切换，目标语言跟随界面语言。
- **更新与缓存**：检查 GitHub 最新 Release；自动更新开启后每天检查一次，有新版本时自动下载并重载（本地 Git 目录有未提交修改时会跳过）。README 和文件数据带缓存，可在设置中管理。
- **外观与体验**：8 种界面语言、可选的右下角悬浮胶囊（可拖动）、可配置的自动刷新间隔。

## 权限与隐私

- Token 只保存在 DSH credential store（<code>dsh-github/token</code>），由 host 读取；浏览器端只调用插件自己的 API，不接触 token。
- 插件的 21 个 <code>/github-console/api/*</code> 路由都要求通过 DSH WebServer 的鉴权，并额外校验同源与自定义 header；写操作有白名单。
- 代码预览是只读纯文本，不执行仓库内容；写操作只在你点击后发生。
- 磁盘缓存位于 <code>~/.dsh/github-console/cache</code>，按 commit SHA 存储，可在设置中关闭或清理。

## 兼容性与已知限制

- **DSH**：0.3.x / 0.4.x（实测 0.3.0-rc.5、0.4.0-rc.1），需要 <code>sidebarRightTabs</code> 服务。
- **Node.js**：>= 22。
- **平台**：web 客户端（右侧栏页签 + 可选的悬浮胶囊）。
- 仓库列表最多取前 100 个；Issue / PR 列表最多取前 30 条。
- 合并 PR 固定为 squash。
- 翻译与自动更新依赖外部服务（DSH AI 模型 / GitHub），分别需要可用的模型与网络。

## 开发与贡献

项目由两层和一份入口配置组成：

- <code>lib/index.js</code>：host 半，注册 WebServer 路由，代理 GitHub REST，读写 DSH credential store，处理翻译、缓存与更新。
- <code>client.js</code>：client 半，<code>window.__ModuleLoader__</code> bundle，注册右侧栏页签、悬浮胶囊和全部界面。
- <code>cordis.patch.yml</code>：host 插件入口配置。

欢迎 Issue 和 PR！报告问题时请附上 DSH 版本、插件版本和复现步骤；修改界面文案或翻译时，请同步更新 8 种语言。

<details>
<summary>Host API 路由（开发者）</summary>

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | <code>/github-console/api/summary</code> | 账号 + 组织 + 仓库 + 配额 |
| GET | <code>/github-console/api/repo</code> | 仓库详情 + issues / pulls / runs / commits |
| GET | <code>/github-console/api/org</code> | 组织信息 + 仓库列表 |
| GET | <code>/github-console/api/search</code> | GitHub 全站搜索 |
| GET | <code>/github-console/api/branches</code> | 分支列表 |
| GET | <code>/github-console/api/tree</code> | 目录列表 / 文件内容 |
| GET/POST | <code>/github-console/api/cache</code> | 磁盘缓存状态 / 修改上限、开关、清理 |
| GET | <code>/github-console/api/notifications</code> | 通知列表 |
| POST | <code>/github-console/api/translate-notifications</code> | 用 DSH AI 接口翻译通知文本 |
| POST | <code>/github-console/api/translate-text</code> | 用 DSH AI 接口翻译 README 等 Markdown 文本 |
| GET | <code>/github-console/api/notification-detail</code> | 加载通知详情 |
| POST | <code>/github-console/api/action</code> | 白名单写操作 |
| GET | <code>/github-console/api/status</code> | 连接状态 |
| GET | <code>/github-console/api/version</code> | 当前版本 / 本地新版本检测 |
| POST | <code>/github-console/api/update</code> | 查询 GitHub Release 并应用更新 |
| POST | <code>/github-console/api/reload</code> | 本地有更新时触发 HMR 重载 |
| GET | <code>/github-console/api/star</code> | 仓库 Star 状态 |
| GET | <code>/github-console/api/readme</code> | 读取 README |
| GET | <code>/github-console/api/image</code> | 代理仓库图片（私有仓库可用） |
| GET/POST | <code>/github-console/api/readme-cache</code> | README 缓存读取 / 写入 |
| POST | <code>/github-console/api/token</code> | 保存 token 到 credential store |

</details>

## 许可证

MIT © [no-Lord](https://github.com/no-Lord)，见 [LICENSE](LICENSE)。
