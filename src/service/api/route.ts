import { fetchClient } from '@/sdk'
import { request } from '../request'

export function fetchGetConstantRoutes() {
  return request(() => fetchClient.GET('/route/getConstantRoutes'), false)
}
export function fetchGetUserRoutes() {
  return request(() => fetchClient.GET('/route/getUserRoutes'))
}
export function fetchIsRouteExist(routeName: string) {
  return request(() => fetchClient.GET('/route/isRouteExist', { params: { query: { routeName } } }))
}
