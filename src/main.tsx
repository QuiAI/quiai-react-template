import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import React, { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ErrorBoundary } from 'react-error-boundary'
import { toast, Toaster } from 'sonner'
import { ErrorFallback } from '@/components/ui/ErrorFallback'
import { router } from '@/router'
import { initTelemetry, telemetry } from '@/sdk'
import { redirectFromLogin } from '@/hooks/common/router'
import { setupAppVersionNotification } from '@/plugins/app'
import { initThemeSettings } from '@/store/modules/theme'
import { useAccount, getToken } from '@/store/modules/auth/shared'
import { useTabOverrides } from '@/store/modules/tab/overrides'
import { clearTabRoutes } from '@/store/modules/tab/helpers'
import { Loading } from '@/components/loading'
import { SessionExpiredDialog } from '@/components/session-expired'
import { $t } from '@/locales'
import { useLayout } from '@/layouts/preferences'
import '@/styles/globals.css'

initTelemetry()
const stopThemeSync = initThemeSettings()

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
})

const stopUpdates = setupAppVersionNotification()
const unsubscribe = useAccount.subscribe((next, previous) => {
  if (next.generation !== previous.generation) {
    queryClient.clear()
    useTabOverrides.setState({}, true)
    if (!getToken()) clearTabRoutes()
  }
  if (
    next.userInfo &&
    (router.state.location.pathname === '/403' ||
      router.state.location.pathname.startsWith('/login/'))
  )
    void redirectFromLogin(router).then(() => {
      if (getToken() && useAccount.getState().generation === next.generation) {
        const locale = useLayout.getState().locale === 'zh' ? 'zh-CN' : 'en-US'
        toast.success($t('page.login.common.loginSuccess', locale), {
          description: $t('page.login.common.welcomeBack', locale, {
            userName: next.userInfo?.userName ?? '',
          }),
        })
      }
    })
  else if (!getToken() || next.userInfo) void router.invalidate()
})
if (import.meta.hot)
  import.meta.hot.dispose(() => {
    stopUpdates?.()
    stopThemeSync()
    unsubscribe()
  })

async function bootstrap() {
  const rootEl = document.getElementById('root')
  if (!rootEl) return
  const root = createRoot(rootEl)
  root.render(<Loading className="min-h-dvh" />)
  if (import.meta.env.DEV && import.meta.env.VITE_MOCK_ENABLED === 'Y') {
    try {
      const { startMocks } = await import('@/mocks/browser')
      const stopMocks = await startMocks()
      if (import.meta.hot) import.meta.hot.dispose(stopMocks)
    } catch (error) {
      telemetry.captureError(error, { operation: 'startMocks' })
    }
  }
  root.render(
    <StrictMode>
      <ErrorBoundary
        FallbackComponent={ErrorFallback}
        onError={(err) => telemetry.captureError(err)}
      >
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
          <SessionExpiredDialog />
          <Toaster richColors position="top-right" />
        </QueryClientProvider>
      </ErrorBoundary>
    </StrictMode>,
  )
}
void bootstrap()
