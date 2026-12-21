# quiai-react-template

QuiAI Forge 配套的 React 19 后台管理起手模板，沿用 `qforge` 技术栈与门禁。

- 底座只读目录：`src/sdk/`、`src/components/ui/`（业务 AI 禁止修改）
- 业务开发目录：`src/features/<module>/`（禁止跨 feature 互相引用）

## 开发与构建

| 目标 | 启动开发服务 | 打包 | 模式配置 |
| --- | --- | --- | --- |
| 本地服务 | `pnpm dev:local` | `pnpm build:dev` | `.env.dev` |
| 测试环境 | `pnpm dev` 或 `pnpm dev:test` | `pnpm build:test` | `.env.test` |
| 生产环境 | `pnpm dev:prod` | `pnpm build` 或 `pnpm build:prod` | `.env.prod` |

- `pnpm preview` 预览产物。`pnpm build:vercel` 使用生产配置和 Hash 路由。`pnpm verify` 依次执行类型、Lint、Knip、模板测试和生产构建。
- 公共配置在 `.env`，字段校验在 `.env-config.ts`。本机覆盖值写入 `.env.test.local` 等文件。所有 `VITE_` 变量对浏览器可见，请勿放入密钥。
- `VITE_BASE_URL` 控制部署目录，如 `/admin/`。`VITE_ROUTER_HISTORY_MODE` 支持 history、hash 和 memory。`VITE_SOURCE_MAP=Y` 输出 Source Map。
- `VITE_SERVICE_BASE_URL` 默认为同源，本地模式指向 `http://127.0.0.1:8080`。代理默认关闭，`.env.dev` 默认开启。开发时开启 `VITE_HTTP_PROXY=Y` 会通过 `/proxy-default` 代理绝对地址。原 SDK 配置 `VITE_API_BASE` 若已指定则优先使用。附加服务采用 JSON，例如 `VITE_OTHER_SERVICE_BASE_URL={"files":"http://127.0.0.1:8090"}`，开发代理前缀为 `/proxy-files`。构建产物直接使用配置的服务地址。

## 页面和路由

默认只挂载空白首页。`src/router/modules/` 保留 Soybean 的路由元数据，`src/router/routes/index.ts` 的 `views` 按路由名绑定 React 页面。未绑定页面的示例配置不会出现在导航、搜索和页签中。首页查询参数保留 `page=1` 和 `status=all` 的默认值，地址栏省略默认参数。

`src/features/` 中保留表格、图表、校验和模拟数据等可独立引用的逻辑。主题、布局和颜色转换沿用原模块路径，统一引用 registry 安装的实现。菜单、面包屑、多页签和语言包分别位于 `src/utils/router/`、`src/store/modules/tab/`、`src/locales/`。已保留 v0.10.4 的示例配置。权限、请求、页签、主题与构建等模块对照 v2.3.1 迁移，详见[源码对照和接入说明](docs/soybean-admin-2.3.1.md)。

用 `pnpm gen-route reports_detail --dry-run` 预览页面与路由文件路径，去掉 `--dry-run` 后生成。默认启用静态权限，新增页面需登录。用 `pnpm cleanup --dry-run` 检查本地构建产物和 Vite 缓存的清理范围。

带参数的路由可以通过 `pnpm gen-route _admin_reports_detail --param id --dry-run` 预览。直接运行 `pnpm gen-route` 进入交互模式。

## 工程命令

运行 `pnpm sa --help` 查看双语提交、提交信息校验、变更日志、发版和依赖升级命令。`pnpm release --version patch --dry-run` 仅在本地预览。推送版本标签会触发 GitHub Release 工作流。[查看命令、工作流和兼容性说明](docs/soybean-admin-2.3.1.md#工程命令)。

## 主题配置

`src/components/theme-config/` 由 shadcn 从 `@quiai/theme-config` 安装。维护入口位于 quiai-registry 的 `registry/react/blocks/theme-config/`。模板在 `src/layouts/basic-layout.tsx` 传入路由、页签、标题与登录用户。未加载账号时沿用 `Super` 作为预览名。

在 registry 中执行 `pnpm check` 并启动本地预览后，可在此仓库检查并同步更新。

```sh
pnpm dlx shadcn@latest add http://127.0.0.1:5173/r/theme-config.json --dry-run
pnpm dlx shadcn@latest add http://127.0.0.1:5173/r/theme-config.json --overwrite
pnpm verify
```

更新会覆盖安装目录中的同名文件。公共默认主题在组件源的 `settings/theme.ts` 维护。模板发布时可在 `src/settings/override.ts` 覆盖部分配置。模板运行时不依赖 registry 服务。
