# #0006 Windows projectmem pre-commit 以 GBK 解码含中文标题的 git log 时失败，继发 NoneType.splitlines；钩子当前为警告模式，95aa778 已提交。需在当前命令子进程启用 UTF-8 并重新预检，不能视为钩子通过。

- 2026-10-17T14:15:40Z `issue`: Windows projectmem pre-commit 以 GBK 解码含中文标题的 git log 时失败，继发 NoneType.splitlines；钩子当前为警告模式，95aa778 已提交。需在当前命令子进程启用 UTF-8 并重新预检，不能视为钩子通过。 [projectmem local Git hooks]
- 2026-10-17T14:34:21Z `attempt`: 仅为本次命令子进程设置 PYTHONUTF8=1，并以 positional files 调用 pjm precheck --level warn；三份已提交工作流与含中文历史的 AGENTS.md 预检无警告、退出0。未修改系统环境或跳过钩子，后续提交沿用此启动方式。 (worked)
