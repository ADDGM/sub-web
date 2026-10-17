# Agent Note: GitHub Actions 可靠性加固

Status: implemented

## Problem

`sub-web` 发布 Vue/Vite 静态站点和双架构容器，需要在发布前拦住配置、版本与工作流错误，并限制并发运行和写权限。`subconverter` 的发布保护可以借鉴，但多平台原生构建矩阵不对应本项目的交付物。

## Decision

CI 与发布入口调用共享质量检查，保护规则以当前工作流配置为准。工作流路径、Semgrep 与最终通知编排由[工作流隔离决策](2026-10-17-fork-actions-isolation.md)补充；本篇保留既有权限、并发和发布保护的理由：

- [持续集成](../../../../.github/workflows/subweb-ci.yml) 监听 `develop` 的 Push、PR 和手动触发；顶层仅有 `contents: read`，同 Ref 的旧运行可取消，构建 Job 超时为 15 分钟。
- [镜像与版本发布](../../../../.github/workflows/subweb-release.yml) 按发布 Tag 分组，`cancel-in-progress: false`，避免同 Tag 发布同时执行；发布 Job 超时为 30 分钟，`contents: write` 和 `packages: write` 仅授予该 Job。
- Release 在登录镜像仓库、构建和推送之前检查 `DOCKER_IMAGE`，并核对 Tag 核心版本与 `package.json`。RC 序号属于发布渠道，不写入包的核心版本；手动发布使用已有 Tag。
- [共享质量检查](../../../../.github/workflows/subweb-quality.yml) 独立运行 actionlint 1.7.12，下载时校验固定 SHA256；它不安装前端依赖、不重复构建，Job 超时为 5 分钟。由 CI 和发布调用；CI 的 Push、PR 均面向 `develop`，并保留手动入口。
- 镜像标签、Release 类型、资产名称和校验和保持既有契约，Telegram 等所有相关任务结束后汇总。通知 Job 使用空权限，通知失败不阻断主发布结果。

原 ZCF 方案中的 Python 字符串策略断言已经由后续决定废弃：字符串位置和正则不理解 YAML 语义，容易因 Job 改名或文本重排误判。当前保留 actionlint，并在工作流评审时核对权限、并发、超时、版本门禁和产物约束；迁移不恢复这些断言。替代决定及残余风险见[现有评估记录第 0.6 节](../../../../docs/plans/github-actions-optimization-plan.md)。

与本篇部分重叠的[镜像 Digest 校验](2026-07-15-docker-image-digests.md)和[缓存韧性](2026-07-15-docker-release-cache-resilience.md)分别持有发布身份及缓存边界，本篇不重复它们的细则。

## Alternatives considered

- **独立 actionlint 工作流与配置评审（原选择，编排由上述隔离决策替代）**：工作流语法检查不必等待前端依赖与构建，成本与当前三个小型 Workflow 相称；代价是仓库特有的治理政策仍需评审。
- **基于字符串扫描的策略检查（后续废弃）**：容易快速加上仓库专用断言，但它与文本结构强耦合，误报、漏报及维护成本高于当前收益。未来若有强制审计需求，应评估真正的 YAML 解析或仓库规则测试。
- **照搬多平台原生构建矩阵（不采用）**：能覆盖各平台原生产物，但本项目没有相应交付物；保留单平台前端检查和单发布 Job 的双架构容器构建。

## Consequences

- 配置与版本错误在发布副作用之前暴露，前端检查使用只读权限，Semgrep 单独拥有代码扫描上传权限，发布串行化减少同 Tag 相互覆盖的风险。
- actionlint 不证明仓库治理政策正确；修改工作流时仍须审查各 Job 的权限、超时、通知容错和版本校验顺序。
- 同 Tag 并发会排队；如果发布复杂度或审计要求明显增长，再评估额外编排与语义规则测试，不因这次迁移扩展发布结构。

## Verification

2026-10-12 迁移时核对了三个当前 Workflow：上述触发、权限、并发、校验顺序与 actionlint 配置存在，Python 字符串策略脚本已不在 Workflow Lint 中。本次核对不等于重新执行线上发布或故意制造并发、版本不匹配等失败场景。

旧文记录“已完成实现与本地验证，并经用户最终确认”；其验证范围包括 `git diff --check`、`js-yaml` 解析、actionlint、当时的策略脚本、`yarn lint:check` 和子路径构建。这是原文的历史结论，不是本次重新运行的结果。当前应用检查命令为 `yarn lint`、`yarn test`、`yarn build:subpath`；工作流语法检查由共享质量检查中的 actionlint Job 执行。

## Provenance

2026-10-12 从 `.zcf/plan/history/2026-07-15_003458_github-actions-guardrails.md` 迁入，保留原文件的日期依据。原文 SHA256：`8d49fc730058ff6f63ccd8a0f9801b97caf4745f4375641b8f805d811553b2f4`。

迁移审计：迁移前没有活跃 Agent Note；另外两篇 ZCF 记录与本篇部分重叠，保留并互链；`docs/plans/github-actions-optimization-plan.md` 提供后续取舍依据，按用户要求留在原位。仍有效的发布边界归入 `implemented/process`，不因旧目录叫 `history` 就冻结归档。
