# Soybean Admin 2.3.1 源码对照

主题和通用 TS 能力以 `soybeanjs/soybean-admin` 的 `v2.3.1` 标签（`af8c2d7a8474920a502bfd9a4aa481fb98790b61`）为基线，干净模板的功能边界参考历史 `thin` 分支（0.9.7，`5a85f937a74d67fe69e1a02f6684ecab729b18f8`）。模板保留 React 19、TanStack Router、Zustand、OpenAPI SDK 和 registry 安装方式。

## 文件与运行入口

| 2.3.1 源码                                                              | 模板对应位置                                                                          | 处理方式                                                                                                      |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `.env*`、`vite.config.ts`、`build/config`、`build/plugins/html.ts`      | 同名配置、`.env-config.ts`、`build/`                                                  | Vite 按模式读取，Zod 校验，支持主服务和附加服务代理、部署目录、构建时间与 Source Map                          |
| `src/constants`、`src/utils/{agent,common,icon,service}.ts`             | `src/constants/`、`src/utils/`                                                        | 保留常量、正则、选项、浏览器判断和服务地址转换，图标绑定由本地资源和 Lucide 处理                              |
| `src/typings`、`src/locales/langs`                                      | `src/typings/`、`src/locales/`                                                        | 复用 API、联合类型和中英文资源，支持中文回退和占位符插值                                                      |
| `src/service/api`、`src/service/request`                                | 同名目录、`src/typings/api/paths.d.ts`                                                | 扩展 SDK 的路径类型，处理业务码、并发续期和单次重试                                                           |
| `src/store/modules/auth`、`src/hooks/business`                          | 同名目录                                                                              | 登录、恢复用户、按按钮码鉴权、切换账号与登出、验证码倒计时                                                    |
| `src/router/elegant/routes.ts`、`src/router/routes`、`src/router/guard` | `src/router/routes/{builtin,index}.ts`、`src/router/guard/route.ts`、`src/router.tsx` | 绑定首页、登录、异常、固定页面、外链内嵌页面和未匹配路由，保护访问及登录回跳                                  |
| `src/store/modules/route`                                               | 同名目录、`src/utils/router/`                                                         | 递归角色与开发环境过滤、排序、菜单路径和搜索，动态数据只匹配本地已注册的名称                                  |
| `src/store/modules/tab`                                                 | 同名目录、`src/layouts/{content,basic-layout}.tsx`                                    | 多开、固定顺序、改名和恢复、关闭和替换、滚动恢复、单页刷新。React Activity 保留已打开页面的组件状态           |
| `src/store/modules/app`、`src/plugins/app.ts`                           | `src/main.tsx`、`src/layouts/`、`src/plugins/app.ts`                                  | 标题、语言、响应式布局、刷新和生产版本检测                                                                    |
| `src/theme`、`src/store/modules/theme`、`packages/color`                | `src/settings/`、`src/store/modules/theme/`、registry 的 `theme-config`               | 深合并默认主题，生产每个 BUILD_TIME 只覆盖一次指定项。5 组颜色各生成 11 级 CSS 变量，如 `--color-primary-500` |
| `src/utils/storage.ts`、`packages/utils/src/storage.ts`                 | `src/utils/storage.ts`                                                                | Zustand persist 提供 local、session 和独立的异步本地缓存。clear 只影响当前命名空间                            |
| `packages/hooks`、`src/hooks/common`                                    | `src/hooks/use-*.ts`、`src/hooks/common/`                                             | 从 registry 安装布尔值、倒计时、加载、权限和表格 Hooks，补充表单规则、路由跳转、分页适配和删除回退            |
| `packages/scripts/src/commands`                                         | `scripts/gen-route.mjs`、`scripts/cleanup.mjs`、`scripts/build-vercel.mjs`            | 路由生成、清理和 Hash 部署，命令见 README                                                                     |

## 连接项目

- 默认 `VITE_AUTH_ROUTE_MODE=static`。开发环境通过 `VITE_TEMPLATE_PREVIEW=Y` 开放独立的空白首页预览。业务权限只由真实用户会话提供。业务路由只保留首页，入口为 `src/features/home/page.tsx`。`/home` 是 `/` 的别名，访问被拒绝时跳转 `/403`。
- `pnpm gen-route reports_detail` 生成 `src/features/reports/detail/page.tsx` 和 `src/router/modules/reports_detail.ts`。在路由元信息中配置 `roles`、`constant`、`hideInMenu`、`keepAlive`、`multiTab` 或 `fixedIndexInTab`。`VITE_STATIC_SUPER_ROLE` 默认值为 `R_SUPER`，只在静态模式跳过角色筛选。按钮权限来自用户的 `buttons`。
- 在应用已有登录入口调用 `useAuth().login(userName, password)`。登录依次请求 `POST /auth/login` 和 `GET /auth/getUserInfo`，续期请求 `POST /auth/refreshToken`。响应外层为 `{ code, msg, data }`，登录结果含 `token` 和 `refreshToken`，用户信息含 `userId`、`userName`、`roles` 和 `buttons`。短信服务由调用方传给 `useCaptcha(send)`。
- 切换到 `dynamic` 后通过 `GET /route/getConstantRoutes` 加载公共路由，登录后另取 `GET /route/getUserRoutes`。后者返回 `{ home, routes }`，home 为路由名。后端的组件字符串不会被执行。另提供 `fetchIsRouteExist` 和 `fetchCustomBackendError`，按需调用。后端仍须对业务请求独立鉴权。
- 已挂载的业务页面可以调用 `useTabActions()` 管理页签。相同路径在 `multiTab` 开启时按排序后的查询参数区分。持久化保存打开的页签路径，组件内状态、临时标题与手动固定仅在当前会话中保留。
- 开启 `VITE_AUTOMATICALLY_DETECT_UPDATE=Y` 时，生产页面可见期间每三分钟检查一次部署目录的 `index.html`，切回前台时再检查一次。检测到新构建时间后由用户选择是否刷新。

## 业务响应与存储

| 配置                               | 默认值           | 行为                                                                        |
| ---------------------------------- | ---------------- | --------------------------------------------------------------------------- |
| `VITE_SERVICE_SUCCESS_CODE`        | `0000`           | 返回 data                                                                   |
| `VITE_SERVICE_EXPIRED_TOKEN_CODES` | `9999,9998,3333` | 同一会话并发共享一次续期，每条请求最多重试一次                              |
| `VITE_SERVICE_LOGOUT_CODES`        | `8888,8889`      | 清除会话                                                                    |
| `VITE_SERVICE_MODAL_LOGOUT_CODES`  | `7777,7778`      | 清除会话并触发 `quiai:session-expired` 事件，由宿主决定提示方式             |
| `VITE_STORAGE_PREFIX`              | `QUIAI_`         | 用于新增的本地、会话和异步缓存。已有 SDK 登录态和 registry 主题沿用各自的键 |

HTTP 401 沿用 SDK 的直接登出处理。需要自动续期的后端须通过成功 HTTP 响应返回约定业务码。公共代理开关沿用 2.3.1 的 N，本地模式 .env.dev 启用代理。未复制上游演示地址或凭据。

## 2.3.1 补充迁移

| 原版入口                                                 | 模板入口                                                  | 支持的能力                                                                                           |
| -------------------------------------------------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `packages/utils`                                         | `src/utils/index.ts`                                      | `nanoid(size = 21)`、`jsonClone`、`Crypto<T>`、`createStorage` 和 `createLocalforage`                |
| `packages/color`                                         | `src/utils/color/index.ts`                                | 1,566 条色名、22 组色板、格式转换、透明度、混色、色差和调色板计算                                    |
| `src/theme/vars.ts`、`src/store/modules/theme/shared.ts` | 同名文件                                                  | 复用原版变量名、亮暗主题 token、原生 RGB 通道变量与阴影变量。颜色算法来自 registry                   |
| `packages/axios`、`packages/hooks/src/use-request.ts`    | `src/service/request/flat.ts`、`src/hooks/use-request.ts` | SDK 负责实际请求，业务码处理和一次续期重试沿用同一套逻辑，支持结果解包和取消                         |
| `packages/scripts`                                       | `scripts/sa.mjs`、`scripts/sa/`                           | 路由生成、清理、双语提交、提交校验、日志、发版和依赖升级                                             |
| `.github`                                                | 同名目录                                                  | 中英文 Issue 与 PR 模板、PR 验证和标签发布工作流。代码风格配置在 `.editorconfig` 与 `.gitattributes` |

### 路由参数与跳转

终端里直接执行 `pnpm gen-route` 会询问路由名和参数名。也可直接指定参数，先预览生成路径。

```sh
pnpm gen-route _admin_reports_detail --param id --dry-run
```

去掉 `--dry-run` 后，生成的页面在 `src/features/_admin/reports/detail/page.tsx`，路径为 `/reports/detail/$id`。前导下划线标记的第一层只用于分组。带必填参数的页面默认隐藏于菜单，启用多页签。业务组件可以使用以下跳转方式。

```ts
const { routerPushByKey } = useRouterPush()
await routerPushByKey('_admin_reports_detail', { params: { id: 12 }, query: { item: 42 } })
```

路由守卫只允许回跳至已授权的本地页面。内置登录入口为 `/login/pwd-login`，可通过 `toLogin` 和 `toggleLoginModule` 切换登录模块。

## thin 分支基础功能补充

| thin 原版                | 模板对应页面或组件                                                                                   |
| ------------------------ | ---------------------------------------------------------------------------------------------------- |
| BasicLayout、BlankLayout | `src/layouts/basic-layout.tsx`、`src/layouts/blank-layout.tsx`                                       |
| GlobalHeader/UserAvatar  | registry 的 `theme-config/user-avatar.tsx`，含头像、用户中心、退出及确认                             |
| 403、404、500、not-found | `/403`、`/404`、`/500` 和未知路径；复用 registry 的异常页及原版插图                                  |
| constant-page            | `/constant-page`，保留公共页面和回首页操作                                                           |
| 登录五种模块             | `/login/pwd-login`、`/login/code-login`、`/login/register`、`/login/reset-pwd`、`/login/bind-wechat` |
| 2.3.1 iframe-page        | `/iframe-page/:url`，HTTP(S) 内嵌及页签缓存                                                          |

密码登录、短信、验证码登录、注册、重置密码、微信绑定均通过 SDK 接入后端。`src/features/login/services.ts` 默认适配器对应 `src/typings/api/paths.d.ts` 的契约，业务项目可据真实服务调整。图片验证码开关为 `VITE_LOGIN_IMAGE_CAPTCHA=Y`，由服务端生成、验证 ID 与答案；注册协议链接通过 `VITE_LOGIN_TERMS_URL` 和 `VITE_LOGIN_PRIVACY_URL` 配置。原 thin 的模拟账号、演示多级菜单和固定页动画属于示例内容，按空白模板要求移除。

## thin 通用基础能力

| 迁移项              | React/TS 对应实现                                                                                                                                                                                 |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 多级菜单与混合布局  | route store 保留授权树与可执行路由表。Registry ThemeLayout 六模式消费同一树，支持递归菜单、下拉面包屑和全局搜索。                                                                                 |
| 路由辅助            | `layouts/route-meta.ts`、`hooks/common/router.ts`、`router/route-name.ts`。支持父级跳转、旧 `:param` 动态路径、外链、新浏览器标签、完整查询及 Hash。仅允许本地注册页面和 HTTP(S) 外链。           |
| 权限与登录/网络拦截 | SDK 保存任意字符串按钮码与角色，`Can`、`useAuth`、`ActionGuard` 和 `useActionGuard` 提供 React 接口。开发预览与业务授权分离。                                                                     |
| 请求配置与错误      | `constants/service.ts`、`service/request/errors.ts`。默认 60 秒超时，按 code 去重 3 秒，可通过 `VITE_SERVICE_SILENT_CODES` 静默指定业务码。会话过期支持确认弹窗。                                 |
| 多服务与数据转换    | SDK `createApiClient` 和 `createServiceClient`，`service/request/transform.ts` 处理 JSON、URL 编码、multipart；`adapter.ts` 提供结果组合和可配置 envelope。                                       |
| 页签和缓存          | Registry 保存横纵滚动位置与实际 URL，支持 Hash 锚点、按页签恢复和关闭清理；`createStorage` 的 local 值默认 7 天过期，`null` 为常驻。可选 `createEncryptedStorage` 使用显式密钥的异步 Web Crypto。 |
| 通用 Hooks          | `useOnline`、`useLoadingEmpty`、`useReload` 和 `createSharedContext`。Registry 发布可复用的网络、加载状态与重载 Hooks。                                                                           |
| 应用状态            | `store/modules/app/index.ts` 提供全局重载、主题抽屉、折叠导航和混合菜单固定接口，和 Registry 同一状态源。启动和路由等待统一使用 Loading。                                                         |
| 图标及设备信息      | `composables/icon.ts`、`composables/system.ts`。支持本地 SVG、Lucide 动态图标和注册业务映射；UA 提供基础设备、系统及浏览器判断。                                                                  |
| 纯 TS 基础工具      | `utils/{number,pattern,typeof}.ts` 和 `typings/utils.d.ts` 复用或适配 thin 的算法和类型。                                                                                                         |
| 工程配置            | `build/utils/index.ts`、`pnpm gen-route-types`、`VITE_MOCK_ENABLED` 和 MSW worker、编辑器建议。                                                                                                   |

保持 2.3.1 的主题定义和默认值。旧 thin 的四种布局、900px 最小宽度、头部反转色及顶部位置不作为默认主题回迁。图标支持 Iconify 的图标名称、本地 SVG 和 Lucide。MDI、Carbon 图标集按首字母分块离线加载，其他图标可通过 Iconify API 获取，配置 `VITE_ICONIFY_URL` 可使用自建 API。设备信息直接由 thin 使用的 UAParserJS 提供。

### 请求、缓存和颜色

- 请求 URL 编码复用 qs.stringify，multipart 仍使用浏览器 FormData；附加服务环境变量使用 JSON5。
- 主题配置和预设合并使用 defu。全局 appActions.reloadPage(duration) 默认延迟 300ms，页签刷新使用 500ms，期间仅卸载目标页。Vite 开发服务自动生成路由类型。

- `flatRequest(send, { id })` 返回 `{ data, error, response }`。调用者将 `send(signal)` 中的 signal 传给 `fetchClient.GET` 或 `POST`。可按 ID 取消、全部取消，也可通过 `createFlatRequest()` 创建独立实例。取消某一请求不会中断其他请求共享的令牌续期。
- `useRequest(queryKey, send)` 返回 data、error、loading、refetch 和 cancel。queryKey 应包含所有请求参数。
- `createLocalforage<StorageType.Local>('indexedDB', 'reports')` 使用独立数据库。`localforage` 默认沿用 local 驱动。直接使用 localForage 的完整异步 API 和独立实例，保留旧 IndexedDB 数据，并在首次访问时迁移旧 Zustand 异步缓存。通过 supports 检查浏览器支持的驱动。
- `new Crypto<T>(secret)` 提供异步 encrypt 和 decrypt。Web Crypto 使用 PBKDF2 和 AES-GCM，密文以 `v1.` 开头。仅在安全上下文中使用，不能读取旧 CryptoJS 密文。请勿在客户端代码或 VITE 环境变量内放置服务端密钥。
- `themeVars.colors.primary` 对应 `rgb(var(--primary-color))`。运行时会同步原版 RGB 通道变量和 Tailwind 主题变量。推荐算法的输入色可能位于非 500 档。按需引用 `@/utils/color` 获取更多调色工具。

### 工程命令

| 命令                                     | 行为                                                                                                                                                 |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm sa --help`                         | 列出子命令                                                                                                                                           |
| `pnpm commit`、`pnpm commit:zh`          | 英文或中文交互提交。预览可用 `pnpm commit:zh --type feat --scope projects --description "新增功能" --dry-run`                                        |
| `pnpm commit:verify --file <文件>`       | 校验已有提交信息，沿用宿主的 Git 钩子设置                                                                                                            |
| `pnpm changelog --total --dry-run`       | 预览按标签划分的全部变更。加 `-l=zh-cn` 使用中文，生成文件时分别写入 CHANGELOG.md 或 CHANGELOG.zh_CN.md                                              |
| `pnpm release --version patch --dry-run` | 预览发版。实际执行要求工作区干净，更新根包版本与日志，创建本地提交和标签，不推送                                                                     |
| `pnpm upkg --dry-run`                    | 预览依赖升级。实际执行调用 npm-check-updates，通过 pnpm 更新锁文件，跳过安装脚本                                                                     |
| `pnpm cleanup --dry-run`                 | 默认清理 dist 和 node_modules/.vite。可用 `--cleanupDir` 明确选择 dist、coverage、node_modules/.vite 或 node_modules，多个目标用逗号分隔。保留锁文件 |

向 main 发起 PR 时，工作流用冻结锁文件安装依赖并运行 `pnpm verify`。推送匹配 `v*` 的版本标签后，发布工作流校验版本格式，提取对应提交范围的日志并创建 GitHub Release。仅发布任务具备写入权限。运行本地构建或预演不会触发远程发布。

## 验收与边界

- `pnpm test` 通过 Vite SSR 执行配置、业务码和续期、路由、颜色、存储、工具函数及请求测试，再通过 Node 测试在临时目录中验证脚本。实际服务仍需按项目接口联调。
- 模板沿用 React、SDK 与 registry 的实现。未移植示例页面、Vue 专属插件、Naive UI、独立 Axios/Alova 客户端及其第三方插件 API。色彩工具直接复用 2.3.1 的 packages/color 源码，并由 registry 与模板共享。
- WebSQL 的可用性由浏览器和 localForage 决定。旧 CryptoJS 密文格式仍与 Web Crypto 不兼容。提交与发版适用于单包模板，使用 c12、bumpp、npm-check-updates 和上游 changelog 的版本校验。变更日志在本地生成，避免上游生成器查询提交作者的邮箱。QForge 已准入本轮基础库及相应类型和脚本依赖。
