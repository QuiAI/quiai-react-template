import React from 'react'
import type { ReactNode } from 'react'
import { useActionGuard } from '@/hooks/use-action-guard'

export function ActionGuard({
  children,
  login,
  network,
  permission,
  role,
}: {
  children: ReactNode
  login?: boolean
  network?: boolean
  permission?: string | readonly string[]
  role?: string | readonly string[]
}) {
  const { allowed, canRun } = useActionGuard({ login, network, permission, role })
  if (!allowed) return null
  return (
    <fieldset
      className="contents m-0 min-w-0 border-0 p-0"
      onClickCapture={(event) => {
        if (!canRun()) {
          event.preventDefault()
          event.stopPropagation()
        }
      }}
    >
      {children}
    </fieldset>
  )
}
