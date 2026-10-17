# #0005 为原有三篇未提交笔记准备的链接更新补丁在 git apply --check 中未通过；需核对 Windows 文本写入的换行转换，原笔记尚未修改。

- 2026-10-17T13:27:14Z `issue`: 为原有三篇未提交笔记准备的链接更新补丁在 git apply --check 中未通过；需核对 Windows 文本写入的换行转换，原笔记尚未修改。 [local note integration patch]
- 2026-10-17T13:27:58Z `attempt`: 确认原笔记为 LF，而 Python Windows 写出的补丁变成 CRLF；将补丁以 UTF-8 原始字节写回后，git apply --check 对三篇原笔记全部通过。 (worked)
- 2026-10-17T13:27:58Z `fix`: 待整合的三篇笔记补丁已用 UTF-8/LF 保存且只读预演通过；原用户笔记保持原位未修改。
