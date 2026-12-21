import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ErrorBoundary } from 'react-error-boundary'
import { Toaster } from 'sonner'
import { ErrorFallback } from '@/components/ui/ErrorFallback'
import { router } from '@/router'
import { initTelemetry, telemetry } from '@/sdk'
import { redirectFromLogin } from '@/hooks/common/router'
import { setupAppVersionNotification } from '@/plugins/app'
import { initThemeSettings } from '@/store/modules/theme'
import { useAccount, getToken } from '@/store/modules/auth/shared'
import { useTabOverrides } from '@/store/modules/tab/overrides'
import { clearTabRoutes } from '@/store/modules/tab/helpers'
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
    (router.state.location.pathname === '/forbidden' ||
      router.state.location.pathname.startsWith('/login/'))
  )
    void redirectFromLogin(router)
  else if (!getToken() || next.userInfo) void router.invalidate()
})
if (import.meta.hot)
  import.meta.hot.dispose(() => {
    stopUpdates?.()
    stopThemeSync()
    unsubscribe()
  })

const rootEl = document.getElementById('root')
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <ErrorBoundary
        FallbackComponent={ErrorFallback}
        onError={(err) => telemetry.captureError(err)}
      >
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
          <Toaster richColors position="top-right" />
        </QueryClientProvider>
      </ErrorBoundary>
    </StrictMode>,
  )
}
