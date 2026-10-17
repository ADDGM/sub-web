# #0002 合并评审发现 validators.js 若仅保留 develop 的可选链 trim，会遗漏上游新增的字段类型检查；sourceSubUrl 或 clientType 为非字符串时会抛异常。需同时保留本地空表单保护与上游非字符串拒绝语义。

- 2026-10-17T07:12:05Z `issue`: 合并评审发现 validators.js 若仅保留 develop 的可选链 trim，会遗漏上游新增的字段类型检查；sourceSubUrl 或 clientType 为非字符串时会抛异常。需同时保留本地空表单保护与上游非字符串拒绝语义。 [src/utils/validators.js]
- 2026-10-17T07:49:34Z `attempt`: 合并 validateForm 的空对象保护与上游 typeof 检查，新增 null、数字 sourceSubUrl、对象 clientType 三项回归；lint、全部 76 测试和 build:subpath 通过。 [src/utils/validators.js] (worked)
- 2026-10-17T07:49:34Z `fix`: validateForm 对空表单与非字符串字段均安全返回 false；7 文件 76 用例、lint 和子路径构建通过。 [src/utils/validators.js]
