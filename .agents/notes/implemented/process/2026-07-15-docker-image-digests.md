# Agent Note: Docker 镜像 Digest 验证

Status: implemented

## Problem

Docker Hub 与 GHCR 的可变标签不能单独证明发布的是哪一个镜像 manifest。发布需要核对两个仓库中的实际对象，并向使用者公开可追溯的不可变引用；同时保持现有单 Job 多架构构建的规模。

## Decision

工作流路径与最终通知编排见[工作流隔离决策](2026-10-17-fork-actions-isolation.md)，本篇的发布保护理由继续适用。

[发布工作流](../../../../.github/workflows/subweb-release.yml) 使用 `docker/build-push-action@v7` 的官方 `digest` 输出作为构建结果，在推送后通过 `docker buildx imagetools inspect` 分别读取 Docker Hub 与 GHCR 标签对应的远端 manifest digest。

- 构建输出与每个远端 digest 都必须匹配 `^sha256:[0-9a-f]{64}$`。无法解析或格式不合法时，步骤失败。
- 两个远端 digest 必须分别等于构建输出；任何不一致都阻止后续静态资产和 GitHub Release 发布。
- Release Notes 与成功发布的 Telegram 通知使用各仓库的 `image:tag@sha256:…` 引用。通知在失败汇总时可能回退为标签或“未解析”，该回退不能视为 digest 已验证。
- 双平台镜像继续在一个发布 Job 中构建，不增加按架构上传 Digest、再合并 Manifest 的 Job 编排。镜像标签、资产名称和 Release 类型保持既有语义。
- [持续集成](../../../../.github/workflows/subweb-ci.yml) 保留 `workflow_dispatch`，支持手动执行前端验证。

原方案为手动入口和 Digest 约束增加过 Workflow Lint 策略断言；后续已取消字符串扫描式检查，现在由运行时 Digest 校验和工作流评审保护这些边界。废弃理由由[工作流可靠性笔记](2026-07-15-github-actions-guardrails.md)记录，不能把迁移后的笔记当作恢复旧脚本的任务。

## Alternatives considered

- **单 Job 构建并核对双仓库远端 manifest（采用）**：保留现有发布结构，又能确认两个注册表暴露的对象与构建结果一致；代价是发布依赖额外的远端查询。
- **按架构拆 Job、上传 Digest、再合并 Manifest（不采用）**：适合需要独立调度、重试各架构构建的发布系统；本项目的单次双架构构建已经够用，新增 Artifact 与 Manifest 编排没有对应收益。该取舍也保留在[现有评估记录](../../../../docs/plans/github-actions-optimization-plan.md)第 0.6 节。

## Consequences

- 使用者可以用不可变镜像引用复现版本，发布结果同时绑定构建输出与两个注册表的实际 manifest。
- 远端查询失败或 digest 不一致会让发布失败，即使镜像标签已经推送；该校验不撤回已推送的标签，也不能保证构建失败前没有外部副作用。
- Digest 校验位于构建之后，不能修复构建阶段的缓存超时；这个边界由[缓存韧性笔记](2026-07-15-docker-release-cache-resilience.md)说明。

## Verification

2026-10-12 迁移时核对了当前 `Inspect published image digests` 步骤中的解析、格式检查、双仓库比较、输出传递，以及 Release Notes 和通知对输出的使用。本次没有访问注册表或重新发布镜像。

旧文记录“已完成实现与本地验证，并经用户最终确认”；列出的验证包括 YAML/嵌入式 Bash/Python 检查、`git diff --check`、`js-yaml`、actionlint、当时的策略脚本、本地 Bash 模拟解析与异常拒绝、`yarn lint:check` 和子路径构建。这些历史记录不代替当前线上验证。当前应用检查使用 `yarn lint`、`yarn test`、`yarn build:subpath`；未来修改 Digest 逻辑时仍需检查无效格式、查询失败和双仓库不一致分支。

## Provenance

2026-10-12 从 `.zcf/plan/history/2026-07-15_023535_docker-image-digests.md` 迁入，保留原文件的日期依据。原文 SHA256：`83dab443fa73aa6e161fda45bb6f298736e3b92f8ad447e8057e7e0c3955d67e`。

迁移审计：本篇持有发布身份校验，工作流治理和缓存记录与其部分重叠，分别互链；现有 `docs/plans` 评估记录留在原位。不可变引用与失败边界仍然有效，因此使用 `implemented/process`，不进入冻结归档。
