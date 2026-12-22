import React from 'react'
import type { ReactNode } from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type PermissionCode = string
type PermissionMode = 'any' | 'all'

function matches(
  granted: readonly string[],
  required: string | readonly string[],
  mode: PermissionMode,
) {
  const codes = typeof required === 'string' ? [required] : required
  return (
    codes.length > 0 &&
    (mode === 'all'
      ? codes.every((code) => granted.includes(code))
      : codes.some((code) => granted.includes(code)))
  )
}

function isAuthSnapshot(value: unknown): value is Partial<AuthState> {
  return typeof value === 'object' && value !== null
}

interface AuthState {
  token: string | null
  permissions: PermissionCode[]
  roles: string[]
  preview: boolean
  setSession: (token: string, permissions: PermissionCode[], roles?: string[]) => void
  clearSession: () => void
  hasPermission: (
    code: PermissionCode | readonly PermissionCode[],
    mode?: PermissionMode,
  ) => boolean
  hasRole: (role: string | readonly string[], mode?: PermissionMode) => boolean
}

const previewEnabled = import.meta.env.DEV && import.meta.env.VITE_TEMPLATE_PREVIEW === 'Y'
const isSuper = (roles: string[]) =>
  import.meta.env.VITE_AUTH_ROUTE_MODE === 'static' &&
  roles.includes(import.meta.env.VITE_STATIC_SUPER_ROLE)

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      permissions: [],
      roles: [],
      preview: previewEnabled,
      setSession: (token, permissions, roles = []) =>
        set({ token, permissions, roles, preview: false }),
      clearSession: () => set({ token: null, permissions: [], roles: [], preview: false }),
      hasPermission: (code, mode = 'any') =>
        Boolean(get().token) && (isSuper(get().roles) || matches(get().permissions, code, mode)),
      hasRole: (role, mode = 'any') =>
        Boolean(get().token) && (isSuper(get().roles) || matches(get().roles, role, mode)),
    }),
    {
      name: 'quiteer-auth-session',
      version: 1,
      migrate: (persisted) => {
        const previous = isAuthSnapshot(persisted) ? persisted : undefined
        return {
          token: previous?.token ?? null,
          permissions: previous?.token ? (previous.permissions ?? []) : [],
          roles: previous?.token ? (previous.roles ?? []) : [],
          // Older templates represented the blank preview using an unauthenticated permission.
          preview: previewEnabled && !previous?.token && Boolean(previous?.permissions?.length),
        }
      },
      partialize: ({ token, permissions, roles, preview }) => ({
        token,
        permissions,
        roles,
        preview,
      }),
      merge: (persisted, current) => {
        const saved = isAuthSnapshot(persisted) ? persisted : undefined
        return {
          ...current,
          ...saved,
          preview: previewEnabled && (saved?.preview ?? current.preview),
        }
      },
    },
  ),
)

export function Can({
  code,
  role,
  mode = 'any',
  fallback = null,
  children,
}: {
  code?: PermissionCode | readonly PermissionCode[]
  role?: string | readonly string[]
  mode?: PermissionMode
  fallback?: ReactNode
  children: ReactNode
}) {
  const allowed = useAuthStore(
    (s) =>
      Boolean(s.token) &&
      (code === undefined || s.hasPermission(code, mode)) &&
      (role === undefined || s.hasRole(role, mode)),
  )
  return allowed ? <>{children}</> : <>{fallback}</>
}
