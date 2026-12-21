export const genderLabels = { '0': '女', '1': '男' }
export const statusLabels = { '1': '启用', '2': '禁用', '3': '冻结', '4': '软删除' }

export interface UserFields {
  userName: string
  age: number | null
  gender: keyof typeof genderLabels | null
  phone: string
  email: string | null
  userStatus: keyof typeof statusLabels | null
}

export interface User extends UserFields {
  id: string
  key: string
  index: number
}

export const titles = {
  index: '序号',
  userName: '用户名',
  age: '用户年龄',
  gender: '性别',
  phone: '手机号码',
  email: '邮箱',
  userStatus: '状态',
  actions: '操作',
}

export type ColumnKey = keyof typeof titles
export const initialColumns = Object.keys(titles) as ColumnKey[]

export function moveColumn(columns: ColumnKey[], key: ColumnKey, target: number) {
  const from = columns.indexOf(key)
  if (target < 0 || target >= columns.length || target === from || from < 0) return columns
  const next = [...columns]
  next.splice(from, 1)
  next.splice(target, 0, key)
  return next
}

const phonePattern = /^1(?:3\d|4[01456789]|5[012356789]|6[2567]|7[0-8]|8\d|9[012356789])\d{8}$/
const emailPattern = /^\w+([-+.]\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/

export function validateUser(user: UserFields) {
  const errors: Partial<Record<keyof UserFields, string>> = {}
  if (!user.userName) errors.userName = '请输入用户名'
  if (user.age === null) errors.age = '请输入年龄'
  if (!user.gender) errors.gender = '请选择性别'
  if (!user.phone) errors.phone = '请输入手机号码'
  else if (!phonePattern.test(user.phone)) errors.phone = '手机号码格式错误'
  if (user.email && !emailPattern.test(user.email)) errors.email = '邮箱格式错误'
  if (!user.userStatus) errors.userStatus = '请选择用户状态'
  return errors
}

// Naive UI's nine slots reserve the first and last pages and up to two jump controls.
export function pageItems(page: number, count: number) {
  if (count <= 9) return Array.from({ length: count }, (_, index) => index + 1)
  const start = Math.max(3, Math.min(page - 2, count - 6))
  return [
    1,
    start > 3 ? 'back' : 2,
    ...Array.from({ length: 5 }, (_, index) => start + index),
    start + 4 < count - 2 ? 'forward' : count - 1,
    count,
  ] as const
}
