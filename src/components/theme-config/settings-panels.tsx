import React from 'react'
import { toast } from 'sonner'
import { useLabels, useThemeConfig } from './preferences'
import { presets, presetSettings, timeFormats } from './settings-data'
import { Section, Toggle, Size, Choice, LayoutCards } from './settings-controls'
import { Input } from '@/components/ui/input'

function options(labels: Record<string, string>, values: string[]) {
  return values.map((value) => ({ value, label: labels[value] ?? value }))
}
export function LayoutSettings() {
  const { settings: s, update } = useThemeConfig()
  const { layout, tab, header, sider, footer, page } = s
  const { mode } = layout
  const wrapper = layout.scrollMode === 'wrapper'
  const t = useLabels().layout
  const c = t.content
  const dims =
    mode === 'vertical'
      ? (['width', 'collapsedWidth'] as const)
      : (['mixWidth', 'mixCollapsedWidth'] as const)
  return (
    <>
      <Section title={t.layoutMode.title}>
        <LayoutCards />
      </Section>
      <Section title={t.tab.title}>
        <Toggle
          label={t.tab.visible}
          checked={tab.visible}
          onChange={(visible) => update({ tab: { ...tab, visible } })}
        />
        {tab.visible && (
          <>
            <Toggle
              label={t.tab.cache}
              tip={t.tab.cacheTip}
              checked={tab.cache}
              onChange={(cache) => update({ tab: { ...tab, cache } })}
            />
            <Size
              label={t.tab.height}
              current={tab.height}
              change={(height) => update({ tab: { ...tab, height } })}
            />
            <Choice
              label={t.tab.mode.title}
              value={tab.mode}
              options={options(t.tab.mode, ['chrome', 'button', 'slider'])}
              change={(tabMode) => update({ tab: { ...tab, mode: tabMode } })}
            />
            <Toggle
              label={t.tab.closeByMiddleClick}
              tip={t.tab.closeByMiddleClickTip}
              checked={tab.closeTabByMiddleClick}
              onChange={(closeTabByMiddleClick) =>
                update({ tab: { ...tab, closeTabByMiddleClick } })
              }
            />
          </>
        )}
      </Section>
      <Section title={t.header.title}>
        <Size
          label={t.header.height}
          current={header.height}
          change={(height) => update({ header: { ...header, height } })}
        />
        <Toggle
          label={t.header.breadcrumb.visible}
          checked={header.breadcrumb.visible}
          onChange={(visible) =>
            update({ header: { ...header, breadcrumb: { ...header.breadcrumb, visible } } })
          }
        />
        {header.breadcrumb.visible && (
          <Toggle
            label={t.header.breadcrumb.showIcon}
            checked={header.breadcrumb.showIcon}
            onChange={(showIcon) =>
              update({ header: { ...header, breadcrumb: { ...header.breadcrumb, showIcon } } })
            }
          />
        )}
      </Section>
      {mode !== 'horizontal' && (
        <Section title={t.sider.title}>
          {dims.map((key) => (
            <Size
              key={key}
              label={t.sider[key]}
              current={sider[key]}
              change={(value) => update({ sider: { ...sider, [key]: value } })}
            />
          ))}
          {mode === 'vertical-mix' && (
            <Size
              label={t.sider.mixChildMenuWidth}
              current={sider.mixChildMenuWidth}
              change={(mixChildMenuWidth) => update({ sider: { ...sider, mixChildMenuWidth } })}
            />
          )}
          {mode.includes('hybrid') && (
            <Toggle
              label={t.sider.autoSelectFirstMenu}
              tip={t.sider.autoSelectFirstMenuTip}
              checked={sider.autoSelectFirstMenu}
              onChange={(autoSelectFirstMenu) =>
                update({ sider: { ...sider, autoSelectFirstMenu } })
              }
            />
          )}
        </Section>
      )}
      <Section title={t.footer.title}>
        <Toggle
          label={t.footer.visible}
          checked={footer.visible}
          onChange={(visible) => update({ footer: { ...footer, visible } })}
        />
        {footer.visible && (
          <>
            {wrapper && (
              <Toggle
                label={t.footer.fixed}
                checked={footer.fixed}
                onChange={(fixed) => update({ footer: { ...footer, fixed } })}
              />
            )}
            <Size
              label={t.footer.height}
              current={footer.height}
              change={(height) => update({ footer: { ...footer, height } })}
            />
            {mode.startsWith('top-hybrid') && (
              <Toggle
                label={t.footer.right}
                checked={footer.right}
                onChange={(right) => update({ footer: { ...footer, right } })}
              />
            )}
          </>
        )}
      </Section>
      <Section title={c.title}>
        <Choice
          label={c.scrollMode.title}
          tip={c.scrollMode.tip}
          value={layout.scrollMode}
          options={options(c.scrollMode, ['wrapper', 'content'])}
          change={(scrollMode) => update({ layout: { ...layout, scrollMode } })}
        />
        <Toggle
          label={c.page.animate}
          checked={page.animate}
          onChange={(animate) => update({ page: { ...page, animate } })}
        />
        {page.animate && (
          <Choice
            label={c.page.mode.title}
            value={page.animateMode}
            options={options(c.page.mode, [
              'fade-slide',
              'fade',
              'fade-bottom',
              'fade-scale',
              'zoom-fade',
              'zoom-out',
              'none',
            ])}
            change={(animateMode) => update({ page: { ...page, animateMode } })}
          />
        )}
        {wrapper && (
          <Toggle
            label={c.fixedHeaderAndTab}
            checked={s.fixedHeaderAndTab}
            onChange={(fixedHeaderAndTab) => update({ fixedHeaderAndTab })}
          />
        )}
      </Section>
    </>
  )
}

export function GeneralSettings() {
  const {
    settings: { header, watermark: w },
    update,
  } = useThemeConfig()
  const t = useLabels().general
  const m = t.watermark
  function patch(values: Partial<typeof w>) {
    update({ watermark: { ...w, ...values } })
  }
  return (
    <>
      <Section title={t.title} className="gap-4">
        {(['multilingual', 'globalSearch'] as const).map((key) => (
          <Toggle
            key={key}
            label={t[key].visible}
            checked={header[key].visible}
            onChange={(visible) => update({ header: { ...header, [key]: { visible } } })}
          />
        ))}
      </Section>
      <Section title={m.title}>
        <Toggle label={m.visible} checked={w.visible} onChange={(visible) => patch({ visible })} />
        {w.visible && (
          <>
            <Toggle
              label={m.enableUserName}
              checked={w.enableUserName}
              onChange={(enableUserName) =>
                patch({ enableUserName, enableTime: !enableUserName && w.enableTime })
              }
            />
            <Toggle
              label={m.enableTime}
              checked={w.enableTime}
              onChange={(enableTime) =>
                patch({ enableTime, enableUserName: !enableTime && w.enableUserName })
              }
            />
            {w.enableTime && (
              <Choice
                wide
                label={m.timeFormat}
                value={w.timeFormat}
                options={options({}, timeFormats)}
                change={(timeFormat) => patch({ timeFormat })}
              />
            )}
            {!w.enableUserName && !w.enableTime && (
              <label className="flex items-center justify-between">
                {m.text}
                <Input
                  unstyled
                  aria-label={m.text}
                  className="h-7 w-[120px] rounded-md border px-2"
                  placeholder="Quiteer Admin"
                  value={w.text}
                  onChange={(e) => patch({ text: e.target.value })}
                />
              </label>
            )}
          </>
        )}
      </Section>
    </>
  )
}

export function PresetSettings() {
  const t = useLabels().appearance.preset
  const update = useThemeConfig((s) => s.update)
  const ids = Object.keys(presets).filter((id): id is keyof typeof presets => id in presets)
  return (
    <Section title={t.title}>
      {ids.map((id) => {
        const s = presetSettings(id)
        return (
          <article
            key={id}
            className="rounded-lg border border-border bg-card p-3 transition-colors hover:border-foreground/30"
          >
            <div className="mb-2 flex items-center gap-2">
              <h5 className="flex-1 truncate text-sm font-semibold text-foreground">
                {t[id].name}
              </h5>
              <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                v{presets[id].version}
              </span>
              <button
                className="rounded-md border border-border bg-background px-2 py-0.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
                onClick={() => {
                  update(s)
                  toast.success(t.applySuccess, {
                    position: 'top-center',
                    id: 'theme-config',
                    duration: 1700,
                  })
                }}
              >
                {t.apply}
              </button>
            </div>
            <p className="mb-3 text-xs leading-4 text-muted-foreground">{t[id].desc}</p>
            <div className="flex items-center gap-1">
              {Object.entries({ primary: s.themeColor, ...s.otherColor }).map(([key, color]) => (
                <span
                  key={key}
                  title={key}
                  className="size-3 rounded-full border border-white/30 first:ring-1 first:ring-primary/50"
                  style={{ backgroundColor: color }}
                />
              ))}
              <span className="ml-auto text-lg">
                {s.themeScheme === 'dark' ? '🌙' : '☀️'}
                {s.grayscale ? '🎨' : ''}
              </span>
            </div>
          </article>
        )
      })}
    </Section>
  )
}
