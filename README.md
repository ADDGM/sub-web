# sub-web

![Vue](https://img.shields.io/badge/Vue-3.5.x-brightgreen.svg)
![Vite](https://img.shields.io/badge/Vite-8.x-646CFF.svg)
![Node](https://img.shields.io/badge/Node-24.x-green.svg)
![License](https://img.shields.io/badge/License-MIT-blue.svg)
![Docker](https://img.shields.io/badge/Docker-Ready-blue.svg)

基于 Vue.js 3.5 与 [tindy2013/subconverter](https://github.com/tindy2013/subconverter) 后端实现的订阅配置自动生成 Web 界面。本仓库是 [CareyWang/sub-web](https://github.com/CareyWang/sub-web) 的维护版 fork，提供 Docker Hub 与 GHCR 多架构镜像。

## ✨ 特性

- 基于 Vue 3.5 + Element Plus 的现代化界面
- Vite 8 构建，热重载开发体验
- 模块化架构：composables / services / utils / config 分层
- 本地 SVG 图标组件与 Element Plus 图标
- 本地存储缓存，TTL 可配置
- 短链接与配置文件上传集成
- 一键导入 Clash
- Docker 一键部署

## 🚀 快速开始

### 使用 Docker（推荐）

```bash
docker run -d \
  -p 58080:80 \
  --restart always \
  --name subweb \
  addgmyh/subweb:latest
```

访问 <http://localhost:58080/>

也可以使用 GitHub Container Registry 镜像：

```bash
docker run -d \
  -p 58080:80 \
  --restart always \
  --name subweb \
  ghcr.io/addgm/sub-web:latest
```

### 本地开发

```bash
git clone https://github.com/ADDGM/sub-web.git
cd sub-web
yarn install
yarn dev
```

访问 <http://localhost:5173/sub-web/>

## 📦 环境要求

- **Node.js**: 24.x
- **Yarn**: 1.22+
- **Docker**: 20.10+（可选）

## 🛠️ 常用命令

| 命令           | 说明             |
| -------------- | ---------------- |
| `yarn dev`     | 启动开发服务器   |
| `yarn build`   | 构建生产版本     |
| `yarn build:subpath` | 构建用于 `/sub-web/` 部署的生产目录 |
| `yarn preview` | 本地预览构建产物 |
| `yarn lint`    | ESLint 代码检查  |
| `yarn test`    | 运行单元测试和订阅流程回归测试 |
| `yarn test:watch` | 持续运行测试 |

## ⚙️ 环境配置

创建 `.env` 文件（参考如下）：

```env
# Subconverter 后端地址
VITE_SUBCONVERTER_DEFAULT_BACKEND=https://api.wcc.best

# 项目与社区链接
VITE_PROJECT=https://github.com/CareyWang/sub-web
VITE_BOT_LINK=https://t.me/subconverter_discuss

# 后端版本页
VITE_BACKEND_RELEASE=https://github.com/tindy2013/subconverter/actions

# 远程配置示例与进阶文档
VITE_SUBCONVERTER_REMOTE_CONFIG=https://raw.githubusercontent.com/tindy2013/subconverter/master/base/config/example_external_config.ini
VITE_SUBCONVERTER_DOC_ADVANCED=https://github.com/tindy2013/subconverter/blob/master/README-cn.md

# 短链接后端
VITE_MYURLS_API=https://suosuo.de/short

# 配置文件托管后端
VITE_CONFIG_UPLOAD_API=https://oss.wcc.best/upload

# 本地存储与缓存 TTL（秒）
VITE_USE_STORAGE=true
VITE_CACHE_TTL=86400
```

如果部署在子路径（如 `/sub-web/`），在构建时指定 base：

```bash
yarn build --base=/sub-web/
```

或在 `vite.config.js` 中设置 `base: '/sub-web/'`。

## 📁 目录结构

```
src/
├── main.js              # 应用入口，插件注册
├── App.vue
├── router/              # Vue Router（history 模式）
├── views/
│   └── Subconverter.vue # 主页面
├── components/          # 可复用组件（弹窗等）
├── composables/         # 共享逻辑（表单、订阅、URL 解析）
├── services/            # API 封装（后端版本、短链接、配置上传）
├── config/              # 常量、客户端类型、远程配置列表
├── utils/               # 工具函数（storage、validators、formatters）
├── plugins/             # Vue 应用初始化（Element Plus、Axios 等）
└── icons/svg/           # SVG 精灵图源文件
```

## 🐳 Docker 部署

### 预构建镜像

Docker Hub：

```bash
docker pull addgmyh/subweb:latest
```

GitHub Container Registry：

```bash
docker pull ghcr.io/addgm/sub-web:latest
```

支持平台：

- `linux/amd64`
- `linux/arm64`

镜像标签：

- `latest`：最新稳定版本
- `vX.Y.Z`：稳定版本标签，例如 `v0.1.3`
- `vX.Y.Z-rc.N`：候选版本标签，例如 `v0.1.3-rc.1`

### 本地构建

```bash
docker build -t subweb-local:latest .

docker run -d \
  -p 58080:80 \
  --restart always \
  --name subweb \
  subweb-local:latest
```

### Docker Compose（含短链接服务）

```bash
cd services

# 编辑 .env，配置端口和域名
# 默认：SUBWEB_PORT=58080, MYURLS_PORT=8002, MYURLS_DOMAIN=example.com
vim .env

docker-compose up -d
```

## 🌐 Nginx 配置示例

```nginx
server {
    listen 80;
    server_name your-domain.com;

    root /var/www/sub-web/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    gzip on;
    gzip_types text/plain text/css application/javascript application/json;
    gzip_min_length 1k;

    location ~* \.(css|js|png|jpg|svg|woff2|ttf|eot)$ {
        add_header Cache-Control "public,max-age=86400";
    }
}
```

## 🔗 相关项目

- **[tindy2013/subconverter](https://github.com/tindy2013/subconverter)** - 订阅转换后端
- **[CareyWang/MyUrls](https://github.com/CareyWang/MyUrls)** - 短链接服务

## 🚦 分支与发布流程

本仓库作为 fork 维护时，将 `master` 仅用于同步上游，所有自定义修改放在 `develop`。

GitHub 默认分支使用 `develop`。自有工作流采用独立文件名，新增检查与通知只在 `develop` 维护：

| 文件 | Actions 名称 | 执行时机与职责 |
| --- | --- | --- |
| `subweb-ci.yml` | 持续集成 | `develop` 的 Push、PR 和手动运行；全部检查结束后发送一次 TG 汇总 |
| `subweb-quality.yml` | 共享质量检查 | 由 CI 与发布调用；并行执行前端检查、actionlint 和 Semgrep |
| `subweb-release.yml` | 镜像与版本发布 | `v*` 标签或从 `develop` 手动运行；验证来源、全部检查通过后发布，最后发送一次 TG 汇总 |

首次启用时，先在仓库 Actions 页面停用上游的 `build.yml` 和 `docker-build-push.yml`，再推送自有工作流到 `develop`，最后将默认分支改为 `develop`。同名工作流的启停状态会跨分支共享，因此自有工作流不复用上游文件名。`master` 保留上游工作流原文，仓库级停用负责阻止它们运行。

每次同步前须检查上游是否新增工作流文件；新增路径不受现有停用记录保护，应先停用再推送 `master`。改默认分支本身不会阻止 `master` 的 Push 工作流。详细边界见[工作流隔离决策](.agents/notes/implemented/process/2026-10-17-fork-actions-isolation.md)。

同步上游后合入开发分支：

```bash
git checkout master
git fetch upstream
git merge --ff-only upstream/master
git push origin master

git checkout develop
git merge master
```

发布前在 `develop` 验证：

```bash
yarn lint
yarn test
yarn build:subpath
```

定版时先更新 `package.json` 的 `version`，版本号不包含 `v` 前缀。例如发布 `v0.1.0` 时，`package.json` 应为：

```json
"version": "0.1.0"
```

候选版本使用 `vX.Y.Z-rc.N` 标签验证 Docker 发布流程，只推送候选版本镜像，不更新 `latest`，例如：

```bash
git tag v0.1.0-rc.1
git push origin v0.1.0-rc.1
```

稳定版本使用 `vX.Y.Z` 标签发布，会同时推送版本镜像和 `latest`，例如：

```bash
git add package.json
git commit -m "chore: release v0.1.0"
git tag v0.1.0
git push origin develop
git push origin v0.1.0
```

Docker 发布由 `v*` 标签触发，并同时推送到 Docker Hub 与 GitHub Container Registry（GHCR）。工作流会校验标签格式，只接受 `vX.Y.Z` 或 `vX.Y.Z-rc.N`；候选版本不会更新 `latest`。发布成功后，工作流会创建或更新 GitHub Release，上传 `dist` 静态资源压缩包和 SHA256 校验文件；如果 Release 已存在，会更新说明并覆盖同名资产。Release 说明会记录发布时间、触发方式、工作流运行编号和提交，便于确认重复运行是否生效。候选标签会创建 prerelease，正式标签会创建 latest release。仓库需要配置变量 `DOCKER_IMAGE=xxxxx/subweb`，以及密钥 `DOCKERHUB_USERNAME`、`DOCKERHUB_PASSWORD`；GHCR 使用 GitHub Actions 自动提供的 `GITHUB_TOKEN`，不需要额外密钥。GHCR 镜像名为 `ghcr.io/xxxxx/sub-web`。

如果标签已经推送，也可以从 Actions 页面手动运行「镜像与版本发布」，选择 `develop`，输入已存在的标签名补建 GitHub Release。标签提交必须已包含在远端 `develop` 中，且包版本匹配；检查与发布使用同一固定提交。旧标签如果没有本次新增的检查脚本，不能直接使用新入口重建，应为同步后的 `develop` 创建新版本。

Semgrep 固定使用官方 `1.178.0` 容器及镜像 Digest，执行 Community Engine 和 `p/ci` 规则集；发现问题、解析失败或下载规则失败都会阻止发布。它不需要 Semgrep 账号或 token，规则集会随官方更新。Vue 原生解析已移除，因此先运行 `python scripts/prepare-semgrep.py <空临时目录>`，再把该目录和 `src scripts .github/workflows Dockerfile` 一起交给 `semgrep scan --oss-only --config p/ci --error --strict --metrics off --disable-version-check`。组件副本保留源行号和相对文件名，`*.vue.js` 对应同名 Vue 源文件；模板只参与通用文本规则，不宣称模板语义或跨文件数据流覆盖。

CI 将 SARIF 中的副本路径映射回原 Vue 文件后上传至 GitHub「Security → Code scanning」，并保存 SARIF 和扫描副本 7 天。只有安全扫描任务申请 `security-events: write`；代码扫描上传失败不掩盖 Semgrep 检查结果，报告仍可从运行产物下载。

需要 TG 通知时，配置密钥 `TELEGRAM_TO` 和 `TELEGRAM_TOKEN`。每次 CI 等全部质量任务结束，每次发布等来源检查、质量任务和发布任务结束，再各发送一条汇总；失败也汇总。缺少密钥时跳过通知，通知失败不改变检查或发布结果。PR 来自外部 fork 时通常拿不到通知密钥。强制取消或从未启动的运行不保证能发送通知。

## 🤝 贡献

1. Fork 本仓库
2. 创建特性分支 `git checkout -b feature/AmazingFeature`
3. 提交更改 `git commit -m 'Add some AmazingFeature'`
4. 推送到分支 `git push origin feature/AmazingFeature`
5. 创建 Pull Request

代码风格：2 空格缩进、单引号、无分号，遵循 ESLint 配置。

## 📄 许可证

MIT License — Copyright © 2020-2025 CareyWang

## 📈 项目统计

<a href="https://star-history.dera.page/#CareyWang/sub-web&type=date&legend=top-left">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://star-history.dera.page/svg?repos=CareyWang/sub-web&type=date&theme=dark&legend=top-left" />
   <source media="(prefers-color-scheme: light)" srcset="https://star-history.dera.page/svg?repos=CareyWang/sub-web&type=date&legend=top-left" />
   <img alt="Star History Chart" src="https://star-history.dera.page/svg?repos=CareyWang/sub-web&type=date&legend=top-left" />
 </picture>
</a>
