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

// 给生成的 OpenAPI 客户端补充模板的通用鉴权和路由契约。
declare module '@/sdk/schema' {
  interface paths {
    '/auth/login': Post<Api.Auth.LoginToken, { userName: string; password: string }>
    '/auth/refreshToken': Post<Api.Auth.LoginToken, { refreshToken: string }>
    '/auth/getUserInfo': Get<Api.Auth.UserInfo>
    '/auth/error': Get<unknown, { code: string; msg: string }>
    '/auth/getSmsCode': Post<boolean, { phone: string }>
    '/auth/getImageCaptcha': Get<Api.Auth.ImageCaptcha>
    '/auth/codeLogin': Post<Api.Auth.LoginToken, Api.Auth.PhoneCode>
    '/auth/register': Post<unknown, Api.Auth.PhonePassword>
    '/auth/resetPwd': Post<unknown, Api.Auth.PhonePassword>
    '/auth/bindWechat': Post<unknown, Api.Auth.PhoneCode>
    '/route/getConstantRoutes': Get<Api.Route.MenuRoute[]>
    '/route/getUserRoutes': Get<Api.Route.UserRoute>
    '/route/isRouteExist': Get<boolean, { routeName: string }>
  }
}
