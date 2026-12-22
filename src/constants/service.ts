export const REQUEST_TIMEOUT = 60 * 1000
export const ERROR_MSG_DURATION = 3 * 1000
export const DEFAULT_REQUEST_ERROR_CODE = 'DEFAULT'
export const DEFAULT_REQUEST_ERROR_MSG = '请求错误~'
export const REQUEST_TIMEOUT_CODE = 'TIMEOUT'
export const REQUEST_TIMEOUT_MSG = '请求超时~'
export const NETWORK_ERROR_CODE = 'NETWORK_ERROR'
export const NETWORK_ERROR_MSG = '网络不可用~'

export const ERROR_STATUS: Record<number, string> = {
  400: '请求参数错误',
  401: '未登录或登录已过期',
  403: '没有权限访问',
  404: '请求地址不存在',
  408: REQUEST_TIMEOUT_MSG,
  429: '请求过于频繁',
  500: '服务器内部错误',
  501: '服务未实现',
  502: '网关错误',
  503: '服务暂时不可用',
  504: '网关超时',
}

export const EnumContentType = {
  json: 'application/json',
  formUrlencoded: 'application/x-www-form-urlencoded',
  formData: 'multipart/form-data',
} as const
