# Agent Note: 同步上游 Vue 3 与订阅流程并保留分支定制

Status: implemented

## Problem

`develop` 的日常构建与发布包含默认后端、配置源、User-Agent 和发布保护。共同基点 `4e84b98` 之后，上游新增 27 个提交，迁移到 Vue 3 + Element Plus 并重构订阅流程。直接覆盖会丢失定制，只修依赖又会长期分叉生成、解析和上传逻辑。

## Decision

采用上游 `762303b84ced593cf869503fdd42b3dd5a575533`（2026-10-06）的 Vue 3.5、Element Plus、Vue Router 4 和订阅工作流。组件继续使用 Options API，入口使用 `createApp` 与应用级插件注册。

- `master` 仅快进镜像上游；`develop` 保留本地定制并通过合并提交接收上游历史。本次实现先在隔离 worktree 验证，主工作区既有未提交内容不参与合并提交。
- [订阅生成与解析](../../../../src/composables/useSubscription.js) 共用参数映射；保留后端地址补全和 `ua` 字段，移除旧 `useUrlParser`，短链展开归 [ShortUrlService](../../../../src/services/shortUrlService.js)。避免用兼容包装继续维护两套参数规则。
- 新表单保持默认 UDP 开启。导入链接遵守上游三态语义：缺失为 `null`、显式开启为 `true`、显式关闭为 `false`，重新生成不得改变该状态。其他缺失布尔参数采用上游的 `false` 语义；它与新表单默认值有意区分。
- 保留本地客户端、后端、远程配置和 User-Agent 列表，以及中文标题、控制台横幅、包版本 `0.1.6` 和 `/sub-web/` 部署路径。
- [生成链接状态](../../../../src/composables/useGeneratedLinks.js) 将短链绑定到当次长链，忽略旧请求结果；导入成功才替换表单；上传成功但复制失败时保留配置链接。行为依据见 [上游订阅流程说明](../../../../docs/changes/2026-09-06-subscription-workflows.md)。
- 测试统一由既有 Vitest 执行：上游回归用例仅适配导入与测试运行入口，保留其断言；现有生成/解析测试迁到共享接口，保留定制行为的覆盖。
- 保留 Docker/Release 的标签、资产、缓存与 Digest 语义，以及子路径整理脚本。自有工作流以独立路径增加 Semgrep 和最终 TG 汇总，具体编排及仓库设置见[工作流隔离决策](../process/2026-10-17-fork-actions-isolation.md)。

## Alternatives considered

- **继续 Vue 2，仅择取兼容修复**：可降低当次迁移成本，但不能完整跟进本次上游，并要求长期移植订阅状态与上传重构。用户明确选择完整跟进。
- **直接使用上游文件覆盖所有冲突**：合并机械成本低，但会丢失 UA、后端补全、默认 UDP、定制配置、包版本和发布流程，因此仅以对应上游模块为基础重新接入定制。
- **保留 Node test 与 Vitest 两个入口**：可以原样运行上游测试脚本，但拆分日常与 CI 检查，并额外启动 Vite 服务。统一到既有 Vitest 后保留同一组断言，也保持单文件 `yarn test <文件>` 用法。

## Consequences

上游状态与参数规则成为单一实现，定制功能有回归保护；后续同步仍需审阅共享参数映射、Vue 插件和构建依赖。导入缺失布尔值的解释随上游变化，不能再以新表单默认值推断导入结果。

Node 24 是必需环境。隔离目录不继承主目录的 mise 版本选择，本次使用已安装的 Node 24.18.0 完成检查，不改全局配置。生成目录和测试依赖按使用结束清理，源代码回归测试保留。

## Verification

- `yarn install --frozen-lockfile`、`yarn lint`、`yarn test`、`yarn build:subpath` 通过；7 个测试文件、76 个用例通过，包含空表单及非字符串字段的合并保护，产物落在 `dist/sub-web/`。
- 浏览器验证后端补全、UA、默认 UDP、显式关闭 UDP 的导入往返、短链失效、无效导入保护、上传后复制失败恢复。使用模拟网络响应，不代表真实后端、短链或上传服务联调。
- 与原 `develop` 比对确认 `Dockerfile`、`scripts/prepare-subpath-dist.mjs`、`src/config/` 和站点清单保持一致；工作流变化另行验证。
- 构建报告来自 `@vueuse/core` 的两条 PURE 注释告警，但构建成功；未执行 Docker 多架构构建、GitHub Actions、远程推送或发版。

## Decision audit

现有三篇 `implemented/process/2026-07-15-*` 分别持有工作流保护、镜像 Digest 与缓存策略。本篇只保留其现行约束，不修改、吸收或替换这些决定。上游 Vue 3 迁移设计保留在 `docs/plans/2026-08-12-vue-3-element-plus-design.md`，本篇补充 fork 的迁移取舍与验证边界。
