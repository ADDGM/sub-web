# Agent Note: Docker 发布缓存韧性优化

Status: implemented

## Problem

原任务记录两次发布在 `Build and push Docker image` 步骤达到 20 分钟后超时，此前最近一次成功运行约 4 分钟。Digest 检查在失败步骤之后，不是该构建超时的直接原因。

当时 Dockerfile 随目标平台重复执行与架构无关的前端构建，依赖安装层也难以独立复用。默认分支切换可能影响 GHA 缓存命中，但原文只将其列为可能原因，没有证明它是唯一根因。

## Decision

工作流路径与最终通知编排见[工作流隔离决策](2026-10-17-fork-actions-isolation.md)，本篇的发布保护理由继续适用。

[Dockerfile](../../../../Dockerfile) 把静态前端构建固定在 BuildKit 原生构建平台：`FROM --platform=$BUILDPLATFORM node:24-alpine AS build`。先复制 `package.json`、`yarn.lock` 并安装依赖，再复制源码并执行 `yarn build:subpath`；静态产物交给目标平台的 Nginx 运行阶段。

[发布工作流](../../../../.github/workflows/subweb-release.yml) 为 GHA 缓存使用稳定的 `scope=sub-web-docker`，导入超时为 `3m`，导出使用 `mode=max,ignore-error=true,timeout=5m`。缓存导出属于可放弃的优化，其失败不能单独阻断镜像和 Release 发布；导入仍有失败或等待成本，不把“导出容错”扩大解释为所有缓存操作都不会失败。

镜像仍发布到 Docker Hub 和 GHCR，平台仍为 `linux/amd64,linux/arm64`，保留既有镜像标签、[Digest 校验](2026-07-15-docker-image-digests.md)、Release 资产与 Telegram 通知行为。构建步骤仍有 20 分钟超时，本方案通过减少重复构建和约束缓存成本处理问题。

## Alternatives considered

- **原生构建平台生成静态资源，依赖层独立缓存，缓存导出容错（采用）**：前端输出与目标 CPU 架构无关，不必为每个目标平台重复执行依赖安装与编译；代价是必须维持静态产物的平台无关性，并维护明确的缓存 Scope。
- **保留按目标平台构建和原有复制顺序（被替换）**：Dockerfile 简单，构建自然遵循目标平台；但本项目只交付静态资源，重复执行前端构建没有对应价值，源码变化还会影响依赖层复用。
- **移除缓存超时或导出容错（后续明确不采用）**：可以让缓存服务获得更多等待时间，并让缓存失败直接可见；代价是重新放大缓存阻塞发布的风险。这个防回退决定见[现有评估记录](../../../../docs/plans/github-actions-optimization-plan.md)第 0.6 节。

## Consequences

- 源码变化不必让依赖安装层失效；缓存导出故障不会单独否定已完成的镜像构建与推送。
- 缓存未命中、导入失败、注册表或网络故障仍可能影响发布。`ignore-error=true` 只描述缓存导出容错，不保证任意缓存异常时整个发布都会成功。
- 若以后构建阶段产出原生二进制或平台专用资源，必须重新评估 `$BUILDPLATFORM` 是否适用；缓存 Scope 或构建结构调整也要复核复用边界。
- 原文的耗时对比属于历史现象，不构成当前发布时长保证。[工作流可靠性笔记](2026-07-15-github-actions-guardrails.md)持有通用超时、权限和并发约束。

## Verification

2026-10-12 迁移时核对了 Dockerfile 的平台、复制顺序和当前 Workflow 的缓存参数；Git 提交 `8d7c19c`（2026-07-15）记录了缓存稳定性实施。[已有评估记录](../../../../docs/plans/github-actions-optimization-plan.md)另有成功 RC 运行及耗时依据，本次未重新查询这些线上记录。

原 ZCF 文档的状态是“实施与本地验证已完成，等待用户最终确认”，列出的本地检查为 `git diff --check`、`yarn lint:check`、`yarn build:subpath`。这里的 `implemented` 表示实现存在，不补写原文缺少的用户最终确认。

当前应用检查命令为 `yarn lint`、`yarn test`、`yarn build:subpath`。缓存故障下是否仍能完成多架构镜像、Digest 和 Release，需要在 GitHub Actions 中针对实际故障验证；普通成功运行不能证明缓存故障分支已经覆盖。本次只迁移文档，不触发手动发布。

## Provenance

2026-10-12 从 `.zcf/plan/current/docker-release-cache-resilience.md` 迁入。源文没有首次提出日期；文件名采用最早可核实的实施日期 2026-07-15（`8d7c19c`），不推定更早的提案时间。原文 SHA256：`0cc11d03879b70a8a3d7867a4fb1391ca67fda3716858d929f6d6b59c6d5b58b`。

迁移审计：旧 `current` 是滞留的流程位置，不能据此把已落地实现重新标成 `proposed`；本篇保留缓存故障与平台边界，和治理、Digest 两篇部分重叠并互链。`docs/plans` 保留原位；持续有效的工具链约束归入 `implemented/process`。
