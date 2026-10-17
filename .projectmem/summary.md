# projectmem - sub-web

_Last updated: 2026-10-17_

## Project purpose
sub-web is a Vue 3 subscription-converter frontend that generates, parses, and shortens subscription URLs through configurable backend services. ADDGM maintains custom defaults and subpath deployment on develop; master mirrors CareyWang/sub-web upstream.

## Recent issues
- [OPEN] #0006 Windows projectmem pre-commit 以 GBK 解码含中文标题的 git log 时失败，继发 NoneType.splitlines；钩子当前为警告模式，95aa778 已提交。需在当前命令子进程启用 UTF-8 并重新预检，不能视为钩子通过。 [projectmem local Git hooks] (open)
- [DONE] #0005 为原有三篇未提交笔记准备的链接更新补丁在 git apply --check 中未通过；需核对 Windows 文本写入的换行转换，原笔记尚未修改。 [local note integration patch] -> 待整合的三篇笔记补丁已用 UTF-8/LF 保存且只读预演通过；原用户笔记保持原位未修改。 (fixed)
- [DONE] #0004 p/ci 实扫发现新工作流第三方 uses 仍引用可变版本标签（8 条）；需要将所有第三方 Action 固定到官方相同版本完整 SHA，并核查 fork-release 与 Vue 文件的规则覆盖。 [.github/workflows/] -> Semgrep CE 1.178.0 使用官方匿名 p/ci 下载规则完成严格扫描，39 个目标 49 条适用规则全部通过；所有 Action 引用固定官方 SHA，Vue 脚本有实际扫描覆盖。 (fixed)
  - Partial attempt: 全部第三方 Action 已固定官方对应版本 SHA；临时安装 Semgrep 1.181.0 复扫仍有 35 项引擎错误（1 个 YAML 解析、3 条规则使用 Pro-only 运算符），不是旧版本升级可解决。继续收窄原因，未屏蔽告警。
  - Partial attempt: 诊断表明 p/ci 当前含 3 条 Community Engine 不支持的 metavariable-name 模块运算符，升级无效；p/default 没有该运算符。Windows Python 默认 GBK 还导致本地规则读取失败，后续仅为子进程启用 UTF-8。
  - Partial attempt: 进一步区分规则来源：匿名下载的 p/ci 仅 160 条且无 Pro 运算符；本机现有登录状态令 CLI 加载 1731 条规则。使用临时匿名 settings 与 UTF-8 子进程复现 CI，保留 p/ci；规则能检查 Vue 需增加脚本提取配置。另将 GHA 表达式移入 env 以避免 Bash 子解析失败。
- [DONE] #0003 Semgrep 1.178.0 本地扫描尝试下载 p/ci 规则时连接 semgrep.dev TLS/读取超时，尚未执行规则扫描；GitHub CLI 也出现 TLS handshake timeout，Context7 鉴权失败、Exa 文档读取超时。PowerShell 获取 GitHub 官方文档成功，继续排查本地代理路径，不把未执行扫描视为通过。 [Semgrep local validation] -> 官方规则下载和 Semgrep 实际扫描已完成，actionlint 下载/哈希核验/语法检查通过；未修改系统代理，网络阻碍已消失。 (fixed)
  - Partial attempt: 恢复后使用同一网络成功下载官方 actionlint 1.7.12 Windows 包及 p/ci 规则，gh API 读取 develop 与 workflow 状态成功；未修改代理或系统设置，正在进行实际扫描。
- [DONE] #0002 合并评审发现 validators.js 若仅保留 develop 的可选链 trim，会遗漏上游新增的字段类型检查；sourceSubUrl 或 clientType 为非字符串时会抛异常。需同时保留本地空表单保护与上游非字符串拒绝语义。 [src/utils/validators.js] -> validateForm 对空表单与非字符串字段均安全返回 false；7 文件 76 用例、lint 和子路径构建通过。 [src/utils/validators.js] (fixed)
- [DONE] #0001 隔离 worktree 首次 yarn install 使用 Node 22.23.1，与 package.json 要求的 Node 24.x 不符；主工作区 node 为 24.18.0。需用现有 Node 24 运行 Yarn，不修改全局配置或 engines 约束。 [local worktree dependency installation] -> 显式使用现有 mise Node 24.18.0 运行隔离 worktree 的 Yarn，安装成功；无需修改 engines 或全局 Node 配置。 [local worktree dependency installation] (fixed)

## Decisions
- 用户于 2026-10-12 明确废弃 sub-web 的 ZCF 流程，采用仓库本地 write-notes-like-deepseek；本次迁移范围仅 .zcf 内的 3 份计划，docs/plans 两份文档保留原位。 [.zcf/plan/]
- 2026-10-17 用户确认完整跟进 CareyWang/sub-web 上游（Vue 3 + Element Plus、订阅工作流重构），保留 ADDGM develop 的默认后端/客户端/远程配置/UA、默认 UDP、子路径部署、包版本 0.1.6、Vitest 质量门禁及 Docker/Release 发布保护；现有未提交工作原位保留，先在隔离 worktree 准备并验证合并结果。master 仅快进镜像上游；不自动推送或发版。 [develop upstream synchronization]
- Semgrep 使用固定 1.178.0 Community Engine 与匿名 p/ci；Vue 原生解析自 1.93.0 移除，使用 Python 标准库在临时目录投影 SFC 的 JavaScript，保留相对路径和源行号，原 src 不变。新增投影脚本属于 develop 质量门禁，不采用实验性 extract 规则或额外 Pro 授权。 [.github/workflows/fork-checks.yml]
- 采纳用户提供的质量工作流参考：Semgrep 使用已核验存在的官方 1.178.0 容器并固定多架构索引 digest；SARIF 先映射投影位置回 Vue 源文件，再用固定 SHA 的 codeql-action/upload-sarif@v4 上传 GitHub Code scanning。仅共享检查调用与 semgrep job 授予 security-events:write，上传失败容错但扫描发现和严格解析失败仍阻断发布，最终 TG 等上传/检查完成。 [.github/workflows/fork-checks.yml]
- 用户确认自有工作流在 develop 使用 subweb-ci.yml（持续集成）、subweb-quality.yml（共享质量检查）和 subweb-release.yml（镜像与版本发布），两处 workflow_call 引用及现行文档同步；项目前缀保持与上游路径隔离。master 继续纯镜像，GitHub 默认分支已为 develop，上游 build.yml/docker-build-push.yml 当前非 active；Semgrep 和全部相关任务结束后的 TG 汇总保持原编排，现有并发组不改。本次授权为本地重命名，未授权新增提交或推送。 [.github/workflows/]
- 采用 projectmem 0.3.4 官方默认版本控制边界：提交 summary.md、PROJECT_MAP.md、AI_INSTRUCTIONS.md、issues/、plan.md 和配置；保留原始 events.jsonl、watch.pid/watch.log、structure.json 与当前问题指针 .current_issue 为本地状态。用户明确允许本次直接修正 PROJECT_MAP.md 的 Vue 3/Element Plus 事实、项目用途及关系，其余记忆仍通过 MCP 写入；计划文件保留初始化骨架，不虚构待办。 [.projectmem/]

## Notes
- 2026-10-12 已将 .zcf/plan 下的可靠性加固、镜像 Digest、缓存韧性 3 份旧计划迁为 2026-07-15-github-actions-guardrails.md、2026-07-15-docker-image-digests.md、2026-07-15-docker-release-cache-resilience.md；三篇均为 implemented/process，含原路径、原文 SHA256、互链、现行配置和历史验证边界。缓存文保留当时等待用户最终确认的事实；字符串策略断言已废弃，不恢复。原 3 文件已移除，.zcf 剩余文件数为 0；docs/plans 未修改。目录/链接、格式、归档及空白检查通过（3 篇活跃、0 归档）；仅做文档迁移和配置核对，未重跑应用构建或线上发布。 [.agents/notes/implemented/process/]
- 2026-10-17 同步检查：upstream/master 与 origin/master 均为 762303b84ced593cf869503fdd42b3dd5a575533（2026-10-06）；本地 master 已从 4e84b98 安全快进至该提交，develop 仍为 c56038e。上游新增 27 提交，含 Vue 3 + Element Plus 和订阅工作流重构；merge-tree 预演 22 个冲突文件。原工作区 .eslintrc.js、.gitignore、AGENTS.md 未提交及若干未跟踪文件保持原位，后续合入需隔离准备并保留定制发布流程。 [Git branches]
- 2026-10-17 最终本地待确认结果：隔离 worktree 的合并全部解决并暂存 46 文件（3008 insertions/1812 deletions），HEAD c56038e、MERGE_HEAD 762303b；master/upstream/master/origin/master 均为 762303b。应用 7 文件76测试、lint、子路径构建与模拟浏览器检查通过；最终 actionlint、23段Shell语法、7标签样例、Semgrep公共p/ci 39目标49适用规则零发现零错误、Vue投影/SARIF映射、两篇新笔记校验通过。临时下载、uv隔离缓存、扫描副本和浏览器日志已清理，node_modules/dist已清理；保留源码worktree及尚待整合的 .tmp-upstream-local-note-links.patch（三篇原未提交笔记更新，git apply --check通过）。原3项tracked修改三方恢复预演通过，主工作区保持原状。拟提交 chore(sync): 同步上游 Vue 3 并完善检查与通知，随后快进develop、恢复用户修改、推送origin/develop、停用旧workflow并改默认分支；commit/push/远端设置与线上验收仍等待最终确认。 [upstream synchronization closeout]
- 用户于 2026-10-17 明确回复“确定”，批准已审阅的46文件提交 chore(sync): 同步上游 Vue 3 并完善检查与通知、合入并推送origin/develop、临时保存/恢复原3项修改、同步3篇原未提交笔记、停用上游两条workflow和默认分支改develop；批准范围不含发布标签。开始执行。 [upstream synchronization approval]
- 已创建合并提交 a3d6ab54d6e272773f5254f23a402b1aece29c9d（parents c56038e 与 762303b），本地develop快进并推送origin/develop，默认分支已改develop。原.eslintrc.js/.gitignore/AGENTS.md的增删内容与临时stash逐文件一致，恢复后清理该stash；3篇旧笔记更新仍保持未提交，5篇笔记链接/格式校验通过。首个CI run 39037067678已启动，Semgrep容器扫描与GitHub Code scanning上传步骤通过，等待前端和TG最终结果。 [upstream synchronization deployment]
- GitHub 设置核查：切默认分支前两条上游workflow均已 disabled_manually；develop不含旧路径，切换后GitHub将ID198940181/198940182显示为 deleted。再次禁用返回403 Unable to disable a workflow that is not active，证实当前非active而不是权限不足。后续同步仍须检查上游路径与workflow状态，不能仅依赖默认分支。 [GitHub workflow state]
- 2026-10-17 上游同步与工作流切换完成：origin/develop 与本地develop均为 a3d6ab54d6e272773f5254f23a402b1aece29c9d，master/origin/master/upstream/master均为762303b，GitHub默认分支develop。线上CI https://github.com/ADDGM/sub-web/actions/runs/39037067678 全部success；前端最后于13:34:32 UTC完成，TG于13:34:35 UTC启动并发送success，验证通知在全部检查结束后运行。Semgrep OSS 1.178.0 code-scanning analysis 1972854613对应此SHA，results_count=0/error为空，SARIF上传已实证成功。主目录依赖更新后lint与76测试通过，原三项tracked修改增删内容完整保留、三篇旧笔记更新仍未提交、5篇笔记校验通过。临时stash、笔记补丁、Vitest缓存已清理；managed worktree已通过工具归档，git worktree list只剩主目录。本次未创建或推送发布标签，Docker/Release尚无新发版运行。 [upstream synchronization completed]
- 2026-10-17 develop 本地完成 fork-ci/checks/release → subweb-ci/quality/release 重命名，发布中文名为镜像与版本发布；两处 reusable uses、README、AGENTS、Git skill 及四篇现行笔记同步。保留既有并发分组与所有执行逻辑，14份文件按预期替换逐字比对通过，原用户未提交内容完整保留。actionlint 1.7.12 官方包哈希校验及检查通过；Semgrep CE 1.178.0 匿名 p/ci 扫描39目标/49适用规则，三份新工作流和5个Vue脚本副本均覆盖，JSON findings=0/errors=0；5篇笔记目录/链接/格式与git diff --check通过。临时下载、报告、投影和缓存已逐个清理，空目录已移除。本次未暂存/提交/推送，远端仍为fork-*文件名；实时核查旧ID198940181和198940182均deleted，默认分支develop。precheck_file 对旧fork-checks和AGENTS出现NoneType.splitlines服务错误，已依据现有记录核对无开放失败历史，其余文件预检正常。 [.github/workflows/]
- 用户已明确授权将本次工作流改名与先前未提交配置/共享文档提交并推送 origin/develop。已形成95aa778（9文件，工作流命名与引用）和b877746（2文件，Prettier配置入口）；规则值与原ESLint内联配置逐项一致。第三组包括3篇迁移维护笔记、AGENTS/CLAUDE桥接、共享范围忽略规则、CodeGraph忽略文件及projectmem共享资料；已检查无凭据形式内容，项目地图更新为Vue3且用途不再占位。工作流actionlint、Semgrep39目标0发现0错误、5篇笔记校验在本轮重命名阶段通过，提交前git diff --check通过；前端代码、依赖及发布标签没有变化。95aa778的非阻断projectmem钩子曾出现GBK错误，使用仅子进程PYTHONUTF8=1重新预检原提交文件及后续提交已成功；默认工具环境的编码问题保留在#0006，不虚称全局修复。 [develop publication preparation]

## Key files
- `2026-07-15-github-actions-guardrails.md`
- `2026-07-15-docker-image-digests.md`
- `2026-07-15-docker-release-cache-resilience.md`
- `.eslintrc.js`
- `AGENTS.md`
- `0.1.6`
- `22.23.1`
- `package.json`
- `24.x`
- `24.18.0`
- `yarn.lock`
- `validators.js`
- `build.yml`
- `docker-build-push.yml`
- `1.178.0`
- `semgrep.dev`
- `1.7.12`
- `1.181.0`
- `1.93.0`
- `.tmp-upstream-local-note-links.patch`

## Open questions
- None logged yet.
