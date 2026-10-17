# #0001 隔离 worktree 首次 yarn install 使用 Node 22.23.1，与 package.json 要求的 Node 24.x 不符；主工作区 node 为 24.18.0。需用现有 Node 24 运行 Yarn，不修改全局配置或 engines 约束。

- 2026-10-17T06:58:43Z `issue`: 隔离 worktree 首次 yarn install 使用 Node 22.23.1，与 package.json 要求的 Node 24.x 不符；主工作区 node 为 24.18.0。需用现有 Node 24 运行 Yarn，不修改全局配置或 engines 约束。 [local worktree dependency installation]
- 2026-10-17T07:01:00Z `attempt`: 在隔离 worktree 使用 mise exec node@24.18.0 -- yarn install --non-interactive，依赖安装成功并生成合并后的 yarn.lock。 [local worktree dependency installation] (worked)
- 2026-10-17T07:01:00Z `fix`: 显式使用现有 mise Node 24.18.0 运行隔离 worktree 的 Yarn，安装成功；无需修改 engines 或全局 Node 配置。 [local worktree dependency installation]
