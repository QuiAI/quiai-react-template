import { create } from 'zustand'
import { useAuthStore } from '@/sdk'
import { localStg } from '@/utils/storage'

export const useAccount = create<{ userInfo: Api.Auth.UserInfo | null; generation: number }>(
  () => ({ userInfo: null, generation: 0 }),
)
export const getToken = () => useAuthStore.getState().token
export const generation = () => useAccount.getState().generation
let rotating = false

// 也捕获 SDK 在 HTTP 401 时触发的会话清除。
useAuthStore.subscribe((state, previous) => {
  if (
    rotating ||
    (state.token === previous.token && (state.token || state.preview === previous.preview))
  )
    return
  useAccount.setState({ userInfo: null, generation: generation() + 1 })
  localStg.remove('refreshToken')
})

export function rotateToken(tokens: Api.Auth.LoginToken) {
  rotating = true
  try {
    const auth = useAuthStore.getState()
    auth.setSession(tokens.token, auth.permissions, auth.roles)
    localStg.set('refreshToken', tokens.refreshToken)
  } finally {
    rotating = false
  }
}

export function logout() {
  localStg.remove('refreshToken')
  useAuthStore.getState().clearSession()
}
