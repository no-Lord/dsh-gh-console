![GitHub Console](docs/console-banner.png)

**简体中文** · [English](README.en.md)

在 DeepSeek Harness 的右侧栏搜索 GitHub 仓库、浏览代码、处理 Issue 和查看 CI 结果——界面支持 8 种语言，并内置通知与 README 的 AI 翻译。

## 本版本亮点

### 🌐 界面支持 8 种语言

插件界面已完整支持 DSH 的 8 种语言，可在「设置 → 显示 → 语言」中即时切换（无需重启）：

**中文 · English · 日本語 · Español · Français · Deutsch · Русский · Português**

### 🧠 通知与 README 翻译

- **通知翻译**：通知列表和通知详情页支持「翻译 / 显示原文 / 显示译文」，可翻译通知标题、详情正文和评论
- **README 翻译**：自述页支持一键翻译 Markdown 内容，保留标题、列表、代码块、链接和图片等格式；长文按段落分块，单次最多翻译前 30,000 字符
- **自动翻译**：设置页「自动翻译」区块可分别开启「通知」和「仓库自述」，默认都关闭
- **目标语言跟随插件界面语言**；翻译调用 DeepSeek Harness 的 AI 接口（当前默认模型），会消耗对应的模型用量与费用
- 也可随时在「显示原文 / 显示译文」之间切换对比阅读

## 安装

前置：DSH 0.3.x / 0.4.0（已验证 0.3.0-rc.5、0.4.0-rc.1）、Node >= 22。

```sh
dsh plugin --profile desktop add github:no-Lord/dsh-gh-console
```

把 desktop 换成你实际使用的 profile 名（web / headless 等）。装完完全退出并重开 DSH，右侧栏「开始」里会出现「GitHub 控制台」。

也可以直接从 Release 的预构建包安装（不需要构建、不需要 npm）：

    dsh plugin --profile desktop add https://github.com/no-Lord/dsh-gh-console/releases/download/v0.1.45/dsh-gh-console-0.1.45.tgz

### 配置 token

插件不写死 token：host 从 DSH 的 credential store 读取（记录 dsh-github/token），不会交给浏览器。两种配法：

- 面板右上角「设置」→ 粘贴 token → 保存；
- 在对话里执行 github_auth login。

权限建议：经典 token 勾 repo + workflow；细粒度 token 勾 Contents RW、Issues RW、Pull requests RW、Actions RW、Metadata R。

### 卸载

    dsh plugin --profile desktop remove dsh-gh-console

## 界面预览

| 仓库概览 | 文件 / 代码（分栏） |
| :---: | :---: |
| <img src="docs/overview.png" width="400" alt="GitHub 控制台概览"> | <img src="docs/files-split.png" width="400" alt="左侧文件列表与右侧代码预览"> |

| README 预览 | GitHub Actions |
| :---: | :---: |
| <img src="docs/readme.png" width="400" alt="插件仓库的 README"> | <img src="docs/actions.png" width="400" alt="查看 main 分支的 CI 运行记录"> |

## 账号连接与退出

- 未登录引导：未连接 GitHub 时概览页显示「连接 GitHub，开始使用控制台」引导卡片（含三步说明和「连接 GitHub 账号」按钮，点击直接进入设置并打开 Token 弹窗）；隐藏搜索栏、操作栏、铃铛和刷新按钮，顶栏显示「未登录」
- 未登录时不启动定时刷新：自动刷新计时器仅在已连接时运行（断开/退出时立即停止并清空倒计时），通知请求也不会在未登录时发出；连上后自动恢复刷新
- 退出登录：退出登录 —— 解除时清空客户端 summary / 状态 / 仓库详情 / 搜索 / 通知 / 胶囊 / README 缓存，顶栏不再显示旧账号头像和用户名，胶囊隐藏，回到未连接状态
- 退出登录按钮：设置页状态行新增「退出登录」按钮；确认弹窗后调用 `DELETE /github-console/api/token` 删除 DSH 凭据库中的 dsh-github/token 记录，清空各类缓存并刷新状态为未连接
- 控制台内弹窗：账号弹窗改为覆盖控制台面板内部（不再遮住整个 DSH 窗口）；「如何获取 token」步骤和「打开 GitHub 令牌设置页」按钮移入弹窗内
- 账号弹窗：设置页不再常驻 Token 输入框 —— 状态行右侧的「切换账号」按钮（未连接时显示「设置 Token」）会打开弹窗输入 Token；首次连接与切换账号共用同一个弹窗，验证通过后自动关闭并刷新数据
- 更换 Token：设置页保存新 Token 时，先用它调用 GitHub `/user` 验证；验证通过才写入凭据库并清空 summary / repo / tree / 通知 / README 缓存、重新加载数据；验证失败不会覆盖旧 Token

## 兼容性

| 项目 | 版本 |
|---|---|
| DSH | 0.3.0-rc.5、0.4.0-rc.1 实测；声明 `engines.dsh: >=0.3.0-rc.3 <0.4.0 \|\| >=0.4.0-rc.1 <0.5.0`（支持 0.3.x 与 0.4.0） |
| Node | >= 22 |
| 平台 | web 客户端（右侧栏页签 + 悬浮胶囊） |

## 权限与安全

- 全部 21 个 `/github-console/api/*` 路由都显式声明 `auth: 'required'`：DSH 0.3 / 0.4 的 WebServer 在进入 handler 前通过 `connection` 的 `webserver/authorize` 校验请求来源（Host / Origin / sec-fetch-site）和浏览器凭据，未通过直接返回 401/403，handler 不会执行（无 cookie 的 curl 实测 401）。
- 在此之外仍保留自定义请求头 `x-ghc-client: 1` 与写操作的 same-origin 校验，作为额外一层。
- token 只从 DSH credential store 读取（记录 `dsh-github/token`），host 代为请求，不交给浏览器
- 读取范围以 token 可见范围为准：仓库、Issue、PR、提交、Actions、通知
- 写入只在你点击后发生：建 Issue、评论、关 Issue、合并 PR、重跑、star、建仓库、标记通知已读
- 文件缓存落在 `~/.dsh/github-console/cache`，按 commit SHA 存储，可在设置里清理或关闭
- 代码预览是纯文本，不执行仓库内容

## 功能

- 概览：当前账号、公开/私有仓库数、组织、API 配额、star 合计、未关 issue 合计
- 组织页：点击组织名称进入组织页，显示组织信息、仓库数、该组织下的仓库列表，可打开组织主页
- GitHub 全站搜索：顶栏下方常驻搜索栏，支持 仓库 / Issues / 用户 / 代码 四种类型，按 star 排序搜任意公开仓库（支持 language:/stars: 等 GitHub 语法），点结果直接看 issue/PR
- 仓库列表：本地搜索、按最近推送 / star / issue 数 / 名称排序，公开/私有过滤
- 自述图片：README 里的 `![alt](path)`、HTML `<img>` 和徽章链接会直接显示图片；仓库内相对路径经带 token 的 `/github-console/api/image` 代理加载（私有仓库可用，单图上限 20MB），外链图片直接加载
- 自述预取范围：面板加载 / 自动刷新时预取全部可见仓库的 README；仓库超过 50 个时只预取最近推送的 50 个（4 并发后台执行）
- 缓存管理：README 缓存同时写入 host 磁盘缓存（CACHE_ROOT/readme/），计入「文件缓存」的已用空间与文件数；点「清理缓存」或关闭磁盘缓存时随目录一并删除，浏览器本地缓存同步清空
- 设置页：卡片标题改为「自动刷新」，间隔项「不检查」改为「不自动刷新」，移除「立即刷新」按钮
- 个人主页跳转：点击控制台左上角的头像或用户名，用浏览器打开自己的 GitHub 主页
- 自述本地缓存：README（含各语言版本 README.zh.md / README.md 等）按 仓库+语言+路径 存到 localStorage，⌘R 刷新页面后仍可直接显示；再次打开仓库或切换已加载过的语言立即显示，不再等待网络
- 自述缓存：已加载的 README 按仓库缓存（记录 pushedAt）；仓库未更新时再次打开直接复用缓存、不再重新请求；手动刷新 / 仓库 push 后才重新拉取；大 README 的预取不会再把已缓存的正文清空
- 自述多语言：仓库若有 README.zh.md / README.en.md 等语言变体，默认按控制台设置的语言（中/英）自动选择；切换控制台语言会重新加载对应自述
- 自述内切换：README 里的相对 Markdown 链接（如 English / 简体中文）点击直接在面板内加载，不跳浏览器
- 截断提示：README 过长被截断时，正文底部显示「自述过长，仅显示前 30 万字符。打开浏览器查看全文 →」，点击用浏览器打开该仓库的 GitHub 首页
- 大 README：超过 1 MB 的自述（如 awesome 列表）会按需通过 raw 接口加载并显示前 30 万字符
- 自述缓存：面板打开 / 自动刷新 / 手动刷新时预取前 8 个仓库及已看过的仓库 README；再次打开直接显示，后台校验更新
- 仓库自述：打开仓库默认进入「自述」页签，自动加载并渲染 README（标题 / 列表 / 代码 / 表格 / 链接）
- 仓库详情：star/fork/issue 统计；文件页左右分栏（左侧文件/目录列表，右侧代码预览，点文件即时切换，可切换分支）；Issues、PR、Actions（可重跑）、最近提交
- 仓库列表/搜索结果里的每个仓库都标「公开 / 私有」
- 常用操作：新建仓库（个人或组织、私有/公开）、新建 Issue、关闭 Issue、评论、合并 PR（squash）、重跑 CI、Star（按钮显示是否已 Star，再点一次取消）、打开网页
- 悬浮胶囊（可选）：右下角常驻小胶囊，点开展示账号、仓库/star/issue 统计与最近仓库，可一键打开右侧栏控制台；默认关闭，在控制台首页顶部操作条点「显示悬浮窗」开启/隐藏
- 胶囊可拖动：按住胶囊或卡片标题栏拖动，位置存在 localStorage（ghc.capsule.pos），窗口缩放时自动夹回可视区
- 缓存：目录/文件按 `repo|commit SHA|path` 内容寻址（同一 commit 永久命中，无过期）；分支列表 5 分钟；概览 45s、仓库详情 20s；文件页分支旁的刷新按钮重新解析分支头 SHA，只有新 commit 的内容才重新下载
- 通知：顶栏铃铛未读角标 + 通知页（未读/最近记录、标为已读、全部已读），控制台/悬浮窗/通知共用一个刷新计时器（默认 1 小时）；悬浮胶囊同步显示未读数
- 自动翻译：设置页「自动翻译」区块下有「通知」和「仓库自述」两个独立选项（默认都关闭），可自由选择对哪一块自动翻译。通知：通知列表与通知详情页的标题、正文和评论；仓库自述：README 展示区（每次最多翻译前 30,000 字符）。翻译调用 DeepSeek Harness 中的 AI 接口（当前默认模型），会消耗对应的模型用量与费用；目标语言跟随本插件设置的界面语言（设置 → 显示 → 语言）
- 原文/译文切换：通知列表和通知详情页都有「翻译 / 显示原文 / 显示译文」按钮，并共享同一显示状态；未开启自动翻译时点「翻译」才会请求翻译，开启自动翻译后仍可随时切回原文
- 通知详情：点击通知标题在插件内打开详情页（不直接跳 GitHub）——Issue / PR 加载正文、状态和最近 12 条评论，Commit 加载提交说明与变更文件，Release 加载发布说明与附件，CheckSuite / WorkflowRun 自动匹配最近的 Actions 运行、任务和失败步骤；其他类型显示基本信息。详情正文和评论也可翻译；详情页右上角保留「在 GitHub 打开」按钮
- README 翻译：自述顶部有「翻译 / 显示原文 / 显示译文」按钮，用 DSH 的 AI 接口（与通知翻译同一套 AI 设置）把 README 翻译为插件界面语言；开启设置中「自动翻译 → 仓库自述」后会在打开 README 时自动翻译。长文按段落分块翻译，单次最多翻译前 30,000 字符并给出提示。翻译会消耗模型用量
- README 图片占位：README 中的图片在加载完成前显示 loading 占位（含 alt），加载失败显示失败标记（含 alt）；直接外链图片与经插件代理加载的图片都适用
- 更新：设置页「关于」有「检查更新」按钮和「自动更新」开关。检查更新会查询插件的 GitHub 仓库最新 Release；开启自动更新后每天检查一次，有新版本时自动下载并重载插件。面板打开/窗口聚焦仍会检查本地版本并热重载；若插件目录是 Git 仓库且有未提交修改，自动更新会跳过以免覆盖本地改动
- 设置：文件缓存开关 / 上限 MB / 已用量 / 一键清理（磁盘缓存落盘在 ~/.dsh/github-console/cache，按 commit SHA 存，超上限自动淘汰最久未访问的）
- 设置：查看连接状态与 token 来源，粘贴替换 token；内置「在哪里获取 token」分步说明与 GitHub 令牌页直达按钮；代码预览开关（关闭后文件页只显示列表）；界面语言支持 DSH 的 8 种语言：中文 / English / 日本語 / Español / Français / Deutsch / Русский / Português，选择后即时切换（无需重启）

## 数据与安全

- token 只存在 DSH credential store（记录 dsh-github/token），由 host 半读取，不交给浏览器
- host 只注册 /github-console/* 精确路由，POST 做同源校验
- 与对话里的 github_* 工具共用同一个 token

## 结构

- lib/index.js：host 半，webServer 路由，代理 GitHub REST，读写 credential store
- client.js：client 半，window.__ModuleLoader__ bundle，注册右侧栏页签与「开始」指南入口
- cordis.patch.yml：host 插件插入

## 路由

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | /github-console/api/summary | 账号 + 组织 + 仓库 + 配额 |
| GET | /github-console/api/repo?repo=owner/name | 仓库详情 + issues/pulls/runs/commits |
| GET | /github-console/api/branches?repo=owner/name | 分支列表 |
| GET | /github-console/api/tree?repo=owner/name&ref=&path= | 目录列表 / 文件内容 |
| GET | /github-console/api/notifications | 未读通知 + 最近记录 |
| POST | /github-console/api/translate-notifications | 用 DSH AI 接口翻译通知文本（标题、正文、评论；目标语言来自插件界面语言，不涉及 token） |
| POST | /github-console/api/translate-text | 用 DSH AI 接口翻译 README 等 Markdown 文本（纯文本返回，目标语言来自插件界面语言） |
| POST | /github-console/api/update | 查询插件 GitHub 仓库最新 Release，发现新版本时下载并应用更新（host 自动重载） |
| GET | /github-console/api/notification-detail?id= | 加载通知详情（Issue / PR 正文和评论、Commit、Release、Actions） |
| GET/POST | /github-console/api/cache | 磁盘缓存状态 / 修改上限、开关、清理 |
| POST | /github-console/api/action | 白名单写操作 |
| GET | /github-console/api/status | 连接状态 |
| POST | /github-console/api/token | 保存 token 到 credential store |

## 已知限制

- 列表只取前 100 个仓库；issue/PR 只取前 30 条
- 合并 PR 固定 squash
- 需要 DSH 0.3.x / 0.4.x 的 sidebarRightTabs 服务（0.3.0-rc.5、0.4.0-rc.1 已验证）
## 许可证

MIT，见 [LICENSE](LICENSE)。
