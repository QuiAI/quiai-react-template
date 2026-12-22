import { delay, http, HttpResponse, type HttpHandler } from 'msw'

interface MockUser {
  userId: string
  userName: string
  password: string
  roles: string[]
  buttons: string[]
}

const mockUsers: MockUser[] = [
  {
    userId: '1',
    userName: 'admin',
    password: '123456',
    roles: ['R_SUPER'],
    buttons: ['B_CODE1', 'B_CODE2', 'B_CODE3'],
  },
  {
    userId: '2',
    userName: 'user',
    password: '123456',
    roles: ['R_USER'],
    buttons: ['B_CODE1'],
  },
]

const TOKEN_PREFIX = 'mock-token-'
const REFRESH_PREFIX = 'mock-refresh-'

function ok(data: unknown) {
  return HttpResponse.json({ code: '0000', msg: 'ok', data })
}

function readStringField(body: unknown, key: string): string | undefined {
  if (typeof body !== 'object' || body === null) return undefined
  const value: unknown = Reflect.get(body, key)
  return typeof value === 'string' ? value : undefined
}

function fail(code: string, msg: string) {
  return HttpResponse.json({ code, msg, data: null })
}

function issueTokens(user: MockUser) {
  return {
    token: `${TOKEN_PREFIX}${user.userName}-${Date.now()}`,
    refreshToken: `${REFRESH_PREFIX}${user.userName}-${Date.now()}`,
  }
}

function findUserByToken(token: string | null): MockUser | undefined {
  if (!token) return undefined
  const raw = token.replace(/^Bearer\s+/i, '')
  if (raw.startsWith(TOKEN_PREFIX)) {
    const rest = raw.slice(TOKEN_PREFIX.length)
    const userName = rest.slice(0, rest.lastIndexOf('-'))
    return mockUsers.find((u) => u.userName === userName)
  }
  if (raw.startsWith(REFRESH_PREFIX)) {
    const rest = raw.slice(REFRESH_PREFIX.length)
    const userName = rest.slice(0, rest.lastIndexOf('-'))
    return mockUsers.find((u) => u.userName === userName)
  }
  return undefined
}

export const handlers: HttpHandler[] = [
  http.post('*/auth/login', async ({ request }) => {
    await delay(180)
    const body: unknown = await request.json().catch(() => null)
    const userName = readStringField(body, 'userName')
    const password = readStringField(body, 'password')
    const user = mockUsers.find((item) => item.userName === userName && item.password === password)
    if (!user) return fail('4001', '用户名或密码错误')
    return ok(issueTokens(user))
  }),

  http.get('*/auth/getUserInfo', async ({ request }) => {
    await delay(120)
    const user = findUserByToken(request.headers.get('Authorization'))
    if (!user) return fail('8888', '登录已过期，请重新登录')
    const { password: _, ...userInfo } = user
    return ok(userInfo)
  }),

  http.post('*/auth/refreshToken', async ({ request }) => {
    await delay(120)
    const body: unknown = await request.json().catch(() => null)
    const user = findUserByToken(readStringField(body, 'refreshToken') ?? null)
    if (!user) return fail('8888', '刷新令牌已失效')
    return ok(issueTokens(user))
  }),

  http.post('*/auth/getSmsCode', async () => {
    await delay(150)
    return ok(true)
  }),

  http.post('*/auth/codeLogin', async () => {
    await delay(180)
    return ok(issueTokens(mockUsers[0]!))
  }),

  http.post('*/auth/register', async () => {
    await delay(180)
    return ok(null)
  }),

  http.post('*/auth/resetPwd', async () => {
    await delay(180)
    return ok(null)
  }),

  http.post('*/auth/bindWechat', async () => {
    await delay(180)
    return ok(null)
  }),

  http.get('*/auth/error', ({ request }) => {
    const url = new URL(request.url)
    const code = url.searchParams.get('code') ?? '5000'
    const msg = url.searchParams.get('msg') ?? '模拟后端业务错误'
    return fail(code, msg)
  }),
]
