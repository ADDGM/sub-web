"""为 Semgrep 生成 Vue 脚本的 JavaScript 副本，保留原组件的行号。"""

import argparse
import json
from pathlib import Path
import re
from urllib.parse import unquote


SCRIPT = re.compile(r"<script\b(?P<attrs>[^>]*)>(?P<body>.*?)</script\s*>", re.S | re.I)
LANG = re.compile(r"\blang\s*=\s*['\"]?([\w-]+)", re.I)


def project_scripts(source):
    # 将模板与样式替换为空白；脚本正文及所有换行保留。
    projected = ["\n" if char == "\n" else " " for char in source]
    for script in SCRIPT.finditer(source):
        language = LANG.search(script["attrs"])
        if language and language[1].lower() not in ("js", "javascript"):
            raise ValueError(f"Semgrep 投影暂不支持脚本语言：{language[1]}")
        start, end = script.span("body")
        projected[start:end] = source[start:end]
    return "".join(projected)


def normalize_report(report, output):
    mapping = {}
    for script in output.rglob("*.vue.js"):
        source = script.relative_to(output).with_suffix("").as_posix()
        for uri in (script.as_posix(), script.resolve().as_posix(), script.resolve().as_uri()):
            mapping[unquote(uri)] = source

    def visit(value):
        if isinstance(value, dict):
            uri = value.get("uri")
            if isinstance(uri, str):
                source = mapping.get(unquote(uri).replace("\\", "/"))
                if source:
                    value["uri"] = source
            for child in value.values():
                visit(child)
        elif isinstance(value, list):
            for child in value:
                visit(child)

    data = json.loads(report.read_text(encoding="utf-8"))
    visit(data)
    report.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="用于保存扫描副本的空目录")
    parser.add_argument("--sarif", type=Path, help="将已有报告中的副本位置映射回 Vue 源文件")
    args = parser.parse_args()
    if args.sarif:
        normalize_report(args.sarif, args.output)
        return
    if args.output.exists() and any(args.output.iterdir()):
        parser.error("输出目录必须为空，避免覆盖现有文件")
    components = sorted(Path("src").rglob("*.vue"))
    for component in components:
        target = args.output / component.with_suffix(".vue.js")
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(project_scripts(component.read_text(encoding="utf-8")), encoding="utf-8")
    print(f"已准备 {len(components)} 个 Vue 组件的 JavaScript 扫描副本：{args.output}")


if __name__ == "__main__":
    main()
