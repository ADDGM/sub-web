# #0004 p/ci 实扫发现新工作流第三方 uses 仍引用可变版本标签（8 条）；需要将所有第三方 Action 固定到官方相同版本完整 SHA，并核查 fork-release 与 Vue 文件的规则覆盖。

- 2026-10-17T12:52:26Z `issue`: p/ci 实扫发现新工作流第三方 uses 仍引用可变版本标签（8 条）；需要将所有第三方 Action 固定到官方相同版本完整 SHA，并核查 fork-release 与 Vue 文件的规则覆盖。 [.github/workflows/]
- 2026-10-17T12:55:02Z `attempt`: 全部第三方 Action 已固定官方对应版本 SHA；临时安装 Semgrep 1.181.0 复扫仍有 35 项引擎错误（1 个 YAML 解析、3 条规则使用 Pro-only 运算符），不是旧版本升级可解决。继续收窄原因，未屏蔽告警。 (partial)
- 2026-10-17T12:55:50Z `attempt`: 诊断表明 p/ci 当前含 3 条 Community Engine 不支持的 metavariable-name 模块运算符，升级无效；p/default 没有该运算符。Windows Python 默认 GBK 还导致本地规则读取失败，后续仅为子进程启用 UTF-8。 (partial)
- 2026-10-17T12:59:44Z `attempt`: 进一步区分规则来源：匿名下载的 p/ci 仅 160 条且无 Pro 运算符；本机现有登录状态令 CLI 加载 1731 条规则。使用临时匿名 settings 与 UTF-8 子进程复现 CI，保留 p/ci；规则能检查 Vue 需增加脚本提取配置。另将 GHA 表达式移入 env 以避免 Bash 子解析失败。 (partial)
- 2026-10-17T13:08:37Z `attempt`: 固定全部 Action SHA、将运行脚本中的 GHA 表达式改为 env、改用稳定的 Vue JavaScript 临时投影后，匿名 p/ci 公共规则实扫通过：39 个目标、49 条适用规则、0 findings、0 errors，含 5 个组件脚本；保留 --strict，没有压制规则。 (worked)
- 2026-10-17T13:08:37Z `fix`: Semgrep CE 1.178.0 使用官方匿名 p/ci 下载规则完成严格扫描，39 个目标 49 条适用规则全部通过；所有 Action 引用固定官方 SHA，Vue 脚本有实际扫描覆盖。
