# #0003 Semgrep 1.178.0 本地扫描尝试下载 p/ci 规则时连接 semgrep.dev TLS/读取超时，尚未执行规则扫描；GitHub CLI 也出现 TLS handshake timeout，Context7 鉴权失败、Exa 文档读取超时。PowerShell 获取 GitHub 官方文档成功，继续排查本地代理路径，不把未执行扫描视为通过。

- 2026-10-17T12:35:42Z `issue`: Semgrep 1.178.0 本地扫描尝试下载 p/ci 规则时连接 semgrep.dev TLS/读取超时，尚未执行规则扫描；GitHub CLI 也出现 TLS handshake timeout，Context7 鉴权失败、Exa 文档读取超时。PowerShell 获取 GitHub 官方文档成功，继续排查本地代理路径，不把未执行扫描视为通过。 [Semgrep local validation]
- 2026-10-17T12:52:02Z `attempt`: 恢复后使用同一网络成功下载官方 actionlint 1.7.12 Windows 包及 p/ci 规则，gh API 读取 develop 与 workflow 状态成功；未修改代理或系统设置，正在进行实际扫描。 (partial)
- 2026-10-17T12:52:26Z `attempt`: 实际 p/ci 扫描完成：191 条规则、33 个目标，发现 8 处 GitHub Action 使用可变 tag；actionlint 1.7.12 校验通过。网络恢复，下一步修复扫描发现。 (worked)
- 2026-10-17T12:52:26Z `fix`: 官方规则下载和 Semgrep 实际扫描已完成，actionlint 下载/哈希核验/语法检查通过；未修改系统代理，网络阻碍已消失。
