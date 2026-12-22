import React, { useEffect, useState } from 'react'
import { Dialog, Tabs, Tooltip } from 'radix-ui'
import { X } from 'lucide-react'
import { toast } from 'sonner'
import { useLabels, useThemeConfig } from './preferences'
import { useApplyTheme } from './theme-transition'
import { Appearance } from './settings-colors'
import { LayoutSettings, GeneralSettings, PresetSettings } from './settings-panels'
import { maskIcon } from './mask-icon'
import swatchUrl from './icons/color-swatch-line.svg'
import { Watermark } from './watermark'

const Swatch = maskIcon(swatchUrl)
const panels = {
  appearance: Appearance,
  layout: LayoutSettings,
  general: GeneralSettings,
  preset: PresetSettings,
}

interface ThemeConfigProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  userName?: string
}
export function ThemeConfig({
  open: controlled,
  defaultOpen = false,
  onOpenChange,
  userName,
}: ThemeConfigProps) {
  const [tab, setTab] = useState('appearance')
  const t = useLabels()
  const { settings, reset, locale, drawerOpen, setDrawerOpen } = useThemeConfig()
  useApplyTheme()
  useEffect(() => {
    if (defaultOpen && controlled === undefined) setDrawerOpen(true)
  }, [defaultOpen, controlled, setDrawerOpen])
  function change(next: boolean) {
    if (controlled === undefined) setDrawerOpen(next)
    onOpenChange?.(next)
  }
  async function copy() {
    try {
      const text = JSON.stringify(settings).replace(/"\w+":/g, (match) => match.replace(/"/g, ''))
      await navigator.clipboard.writeText(text)
      toast.success(t.configOperation.copySuccessMsg, {
        position: 'top-center',
        id: 'theme-config',
        duration: 1700,
      })
    } catch {
      toast.error(locale === 'zh' ? '复制配置失败' : 'Copy failed', {
        position: 'top-center',
        id: 'theme-config',
        duration: 1700,
      })
    }
  }
  return (
    <>
      {settings.watermark.visible && <Watermark options={settings.watermark} userName={userName} />}
      <Dialog.Root open={controlled ?? drawerOpen} onOpenChange={change}>
        <Dialog.Trigger
          className="soy-tool"
          aria-label={t.themeDrawerTitle}
          title={t.themeDrawerTitle}
        >
          <Swatch className="size-5" />
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[9998] bg-black/30 duration-300 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=open]:fade-in" />
          <Dialog.Content
            aria-describedby={undefined}
            className="soy-drawer fixed inset-y-0 right-0 z-[9999] flex w-[400px] max-w-[90vw] flex-col overflow-hidden rounded-lg bg-card text-sm leading-[1.6] text-card-foreground shadow-2xl outline-none duration-300 data-[state=open]:animate-in data-[state=open]:slide-in-from-right data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right"
          >
            <div className="flex h-[51px] shrink-0 items-center justify-between border-b px-6">
              <Dialog.Title className="text-lg leading-none font-medium">
                {t.themeDrawerTitle}
              </Dialog.Title>
              <Dialog.Close
                aria-label={locale === 'zh' ? '关闭设置' : 'Close'}
                className="-mr-1 rounded p-1 text-muted-foreground hover:bg-accent"
              >
                <X size={18} />
              </Dialog.Close>
            </div>
            <Tooltip.Provider delayDuration={220}>
              <Tabs.Root
                value={tab}
                onValueChange={setTab}
                className="min-h-0 flex-1 overflow-y-auto px-6 py-4 [scrollbar-width:none]"
              >
                <Tabs.List
                  aria-label={t.themeDrawerTitle}
                  className="mb-4 flex h-10 rounded-md bg-accent p-1"
                >
                  {Object.entries(t.tabs).map(([id, label]) => (
                    <Tabs.Trigger key={id} value={id} className="soy-segment">
                      {label}
                    </Tabs.Trigger>
                  ))}
                </Tabs.List>
                {Object.entries(panels).map(([id, Panel]) => (
                  <Tabs.Content
                    key={id}
                    value={id}
                    className="flex min-h-[400px] flex-col gap-4 outline-none"
                  >
                    <Panel />
                  </Tabs.Content>
                ))}
              </Tabs.Root>
            </Tooltip.Provider>
            <div className="flex shrink-0 justify-between border-t px-6 py-4">
              <button
                className="h-[34px] rounded-md border border-current px-[13px] text-destructive hover:opacity-75"
                onClick={() => {
                  reset()
                  toast.success(t.configOperation.resetSuccessMsg, {
                    position: 'top-center',
                    id: 'theme-config',
                    duration: 1700,
                  })
                }}
              >
                {t.configOperation.resetConfig}
              </button>
              <button
                className="h-[34px] rounded-md bg-primary px-[14px] text-primary-foreground hover:brightness-110"
                onClick={copy}
              >
                {t.configOperation.copyConfig}
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}
