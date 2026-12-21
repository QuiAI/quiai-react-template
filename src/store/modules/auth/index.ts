import { useAuthStore, type PermissionCode } from '@/sdk'
import { localStg } from '@/utils/storage'
import { fetchLogin, fetchGetUserInfo } from '@/service/api'
import { clearTabRoutes } from '../tab/helpers'
import { generation, getToken, logout, useAccount } from './shared'

const knownPermissions: PermissionCode[] = [
  'order:read',
  'order:write',
  'order:delete',
  'admin:all',
]
let loading: { generation: number; promise: Promise<Api.Auth.UserInfo> } | undefined

export function initUserInfo() {
  const current = generation()
  if (loading?.generation === current) return loading.promise
  const promise = fetchGetUserInfo()
    .then((info) => {
      const token = getToken()
      if (!token || generation() !== current) throw new Error('会话已切换')
      if (!info.userId || !Array.isArray(info.roles) || !Array.isArray(info.buttons))
        throw new Error('用户信息无效')
      const permissions = knownPermissions.filter((code) => info.buttons.includes(code))
      const last = localStg.get('lastLoginUserId')
      if (last !== info.userId) clearTabRoutes()
      localStg.set('lastLoginUserId', info.userId)
      useAccount.setState({ userInfo: info })
      useAuthStore.getState().setSession(token, permissions)
      return info
    })
    .finally(() => {
      if (loading?.generation === current) loading = undefined
    })
  loading = { generation: current, promise }
  return promise
}

export function login(userName: string, password: string) {
  return loginWith(() => fetchLogin(userName, password))
}

export async function loginWith(requestTokens: () => Promise<Api.Auth.LoginToken>) {
  const start = generation()
  const tokens = await requestTokens()
  if (start !== generation() || !tokens.token || !tokens.refreshToken)
    throw new Error('登录会话无效')
  useAuthStore.getState().setSession(tokens.token, [])
  localStg.set('refreshToken', tokens.refreshToken)
  const current = generation()
  try {
    return await initUserInfo()
  } catch (error) {
    if (current === generation()) logout()
    throw error
  }
}
