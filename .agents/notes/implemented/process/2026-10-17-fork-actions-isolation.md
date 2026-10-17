# Agent Note: 隔离上游工作流并汇总 fork 检查与发布结果

Status: implemented

## Problem

`master` 用于镜像 CareyWang/sub-web，而上游的 `docker-build-push.yml` 在 Push 到 `master` 时推送固定的 `careywong/subweb:latest`。fork 没有该仓库授权，重复运行消耗 Actions 时间。用户要求在 `develop` 增加 Semgrep、中文工作流名称，并在全部相关任务结束后发送 TG。

## Decision

`master` 保持上游原文；自有功能只在 `develop` 维护。仓库默认分支使用 `develop`，并在 GitHub 仓库级停用上游的两条工作流。自有文件采用 `subweb-` 项目前缀并按职责命名，避免同路径工作流跨分支共享启停状态。

- [持续集成](../../../../.github/workflows/subweb-ci.yml) 监听 `develop` 的 Push、PR 和手动触发，调用共享检查；`notify` 等调用完成后发送一次 TG 汇总。
- [共享质量检查](../../../../.github/workflows/subweb-quality.yml) 只响应 `workflow_call`，并行执行前端检查、actionlint 和 Semgrep；检查目标以调用方传入的 SHA 固定。前端检查为冻结安装、lint、76 项单测和子路径构建。
- [镜像与版本发布](../../../../.github/workflows/subweb-release.yml) 先验证标签、包版本及 `origin/develop` 祖先关系，再在同一 SHA 上执行所有检查，成功后发布。最终 `notify` 依赖来源验证、共享检查、镜像与 Release 三部分；失败和可调度的取消结果也汇总。
- 第三方 Action 固定官方同版本的完整提交 SHA，旁注版本便于升级。`run` 使用环境变量传递工作流表达式，避免直接插入 Shell。
- 通知沿用 `TELEGRAM_TO` / `TELEGRAM_TOKEN`，空权限、缺密钥跳过、发送失败不改变主结果；外部 fork PR 通常没有密钥。强制取消和未启动的运行可能无法发送通知。
- 保留双架构、RC/stable、双仓库 Digest、缓存超时与导出容错、Release 资产及覆盖更新语义。此改造不发版，也不改变包版本 `0.1.6`。

## Semgrep coverage

固定官方 Semgrep `1.178.0` 容器及多架构镜像索引 Digest，使用 CE、匿名官方 `p/ci` 和 `--oss-only --error --strict`；发现、解析错误、规则下载失败都阻断检查。规则内容随官方更新，升级时重新扫描。无需 Semgrep token，也不把已有本地账号的 Pro 规则注入 CI。

Vue 原生解析在 Semgrep 1.93.0 已移除。[投影脚本](../../../../scripts/prepare-semgrep.py) 用标准库将 SFC 脚本保存为临时 `src/**/*.vue.js`，将模板和样式替换为空白以保留源行号；不支持的脚本语言直接失败，避免无声漏扫。扫描覆盖应用 JS、构建脚本、工作流、Dockerfile 和投影文件。Vue 模板只有通用文本规则覆盖，不宣称模板语义、跨文件分析或依赖漏洞扫描。

CI 先用同一脚本的 `--sarif` 模式把投影路径映射回 Vue 源文件，再调用固定 SHA 的 `github/codeql-action/upload-sarif@v4` 上传至 GitHub Code scanning。调用方允许传递 `security-events: write`，共享工作流中仅 Semgrep job 使用该权限；SARIF 上传失败容错，扫描失败仍阻断发布。最终 TG 等扫描、报告处理及上传都结束。

CI 保存 SARIF 和投影副本 7 天；副本中的文件名和行号对应原 Vue 文件。日常命令以共享工作流为准，本地完成验证后清理副本。Windows 本次通过仅对子进程启用 UTF-8 读取规则，未修改系统环境或全局安装。

## Repository settings

部署顺序为先停用 `.github/workflows/build.yml`（ID `198940181`）和 `.github/workflows/docker-build-push.yml`（ID `198940182`），再推送新 `develop` 工作流，最后改默认分支为 `develop` 并复查状态。改默认分支本身不拦截 `master` 的 Push；以后上游新增工作流路径时须在推送前重新审查停用范围。

本次代码在隔离 worktree 准备。2026-10-17 切换前基线为默认分支 `master`、上述工作流 active，`develop` 无分支保护和生效 rules。用户已确认执行提交、推送和设置切换。整合时保留原工作区未提交修改；旧标签没有新增检查脚本时，不保证能通过新发布入口重建。

## Alternatives considered

- **在 master 修改上游工作流，加入仓库或分支条件**：保护随文件分发，但破坏纯镜像约定，后续同步还需重复解决工作流差异，因此采用仓库级停用。
- **停用旧工作流并复用同名文件**：文件更少，但启停状态跨分支共享，会一并停掉 develop；独立路径保留自有运行入口。
- **独立运行多个检查工作流，各自发送 TG**：各检查可独立维护，但不能保证通知等所有检查结束；共享检查与调用方最终通知建立明确的依赖关系。
- **原生 Vue 解析或实验性提取规则**：配置看似更短，但本机验证前者已移除、后者不能可靠生成可扫描脚本，采用标准库投影并做正负样例检查。

## Consequences

同步上游不再依赖修改 master 文件来控制发布。CI 和发布共用检查，通知只反映各自一次运行的最终结果；Push CI 与标签发布仍是两个独立事件，各可有一条通知。Semgrep 增加安装和扫描时间，规则服务故障也会阻止发布；这种失败不会被当成安全检查通过。

镜像推送后的 Digest 或 Release 失败不会回滚已推送的标签，沿用原有发布边界。将默认分支切为 develop 也会改变新 PR 的默认目标和手动运行入口。停用清单需要随上游新工作流维护，不能一次配置后永久忽略。

## Verification

- actionlint `1.7.12` 官方 Windows 包校验 SHA256 后检查三个工作流通过；嵌入式 Shell 的语法检查和 7 个标签格式/注入拒绝样例通过。
- Semgrep 使用从官方匿名入口下载的 `p/ci`（160 条规则）严格扫描：39 个目标、49 条适用规则、0 findings、0 errors；包含 5 个 Vue 脚本副本。扫描结果以实际 JSON 为准，不以控制台的完成提示推断通过。
- 本次公共规则文件 SHA256 为 `5caa66938a54da0847c3bd2849daf03374204461a61625c1015fdfb4d31026be`。投影正负样例确认只匹配脚本中的 `eval` 且保留第 3 行位置；报告映射覆盖相对路径、绝对路径、含空格的 file URI，并保留原行号和无关路径。
- 应用安装、lint、7 个测试文件 76 用例和子路径构建已通过，浏览器模拟交互结果见[上游迁移决策](../architecture/2026-10-17-upstream-vue3-sync.md)。
- 官方 Docker Hub API 已核验 Semgrep 镜像版本及 Digest；本地运行同版本 CLI，尚未运行 Linux 容器、远端 Actions、GitHub Code scanning 上传、真实 Docker 发布和 TG 发送，这些仍需部署后验收。

## Decision audit

2026-07-15 的工作流保护、镜像 Digest、缓存韧性三篇本地流程笔记分别保留既有保护理由；本篇替换工作流路径和通知编排，不改变 Digest/缓存决定。原文目前属于主工作区既有未提交内容，分支整合时同步其链接并继续保持未提交，不将整篇纳入本次提交。上游迁移笔记与本篇互链；既有 `docs/plans` 留在原位。
