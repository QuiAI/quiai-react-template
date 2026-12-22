import { toast } from 'sonner'
import { fetchClient } from '@/sdk'
import { useLayout } from '@/layouts/preferences'
import { $t } from '@/locales'

export function getHtmlBuildTime(html: string) {
  return html.match(/<meta\s+name=["']buildTime["']\s+content=["']([^"']+)["']/i)?.[1] ?? null
}

export function setupAppVersionNotification() {
  if (!import.meta.env.PROD || import.meta.env.VITE_AUTOMATICALLY_DETECT_UPDATE !== 'Y')
    return undefined
  let notified = false
  let active: AbortController | undefined
  let timer: number | undefined
  async function check() {
    if (active || notified || document.hidden) return
    const controller = new AbortController()
    active = controller
    try {
      const { data } = await fetchClient.GET('/index.html', {
        baseUrl: import.meta.env.BASE_URL.replace(/\/$/, '') || location.origin,
        params: { query: { time: Date.now() } },
        parseAs: 'text',
        cache: 'no-store',
        signal: controller.signal,
      })
      const build = getHtmlBuildTime(data ?? '')
      if (controller.signal.aborted || !build || build === BUILD_TIME) return
      notified = true
      const lang = useLayout.getState().locale === 'zh' ? 'zh-CN' : 'en'
      toast($t('system.updateTitle', lang), {
        id: 'app-version',
        duration: Infinity,
        description: $t('system.updateContent', lang),
        action: { label: $t('system.updateConfirm', lang), onClick: () => location.reload() },
        cancel: {
          label: $t('system.updateCancel', lang),
          onClick: () => {
            notified = false
          },
        },
        onDismiss: () => {
          notified = false
        },
      })
    } catch {
      // 离线或取消时留到下一轮检查。
    } finally {
      if (active === controller) active = undefined
    }
  }
  function schedule() {
    window.clearInterval(timer)
    if (!document.hidden) timer = window.setInterval(check, 180_000)
  }
  function onVisibility() {
    schedule()
    if (!document.hidden) void check()
  }
  document.addEventListener('visibilitychange', onVisibility)
  schedule()
  return () => {
    document.removeEventListener('visibilitychange', onVisibility)
    window.clearInterval(timer)
    active?.abort()
  }
}
