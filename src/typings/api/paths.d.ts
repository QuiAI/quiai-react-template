import '@/sdk/schema'

type Json<T> = { content: { 'application/json': T } }
type Get<T, Query = never> = {
  get: {
    parameters: [Query] extends [never] ? {} : { query: Query }
    responses: { 200: Json<App.Service.Response<T>> }
  }
}
type Post<T, Body> = {
  post: { requestBody: Json<Body>; responses: { 200: Json<App.Service.Response<T>> } }
}

// 给已有 OpenAPI 客户端补充模板契约，不改变订单接口或 SDK 中间件。
declare module '@/sdk/schema' {
  interface paths {
    '/auth/login': Post<Api.Auth.LoginToken, { userName: string; password: string }>
    '/auth/refreshToken': Post<Api.Auth.LoginToken, { refreshToken: string }>
    '/auth/getUserInfo': Get<Api.Auth.UserInfo>
    '/auth/error': Get<unknown, { code: string; msg: string }>
    '/route/getConstantRoutes': Get<Api.Route.MenuRoute[]>
    '/route/getUserRoutes': Get<Api.Route.UserRoute>
    '/route/isRouteExist': Get<boolean, { routeName: string }>
    '/index.html': {
      get: {
        parameters: { query: { time: number } }
        responses: { 200: { content: { 'text/html': string } } }
      }
    }
  }
}
