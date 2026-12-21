import type { Preferences } from '@/layouts/preferences'

type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] }

// 发布新版本时仅覆盖指定配置，用户随后仍可自行修改。
export const overrideThemeSettings: DeepPartial<Preferences> = {}
