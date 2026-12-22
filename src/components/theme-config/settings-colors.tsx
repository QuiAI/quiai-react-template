import React from 'react'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Radio } from '@base-ui/react/radio'
import { Checkbox } from '@base-ui/react/checkbox'
import { Check } from 'lucide-react'
import sunny from './icons/sunny.svg'
import night from './icons/nightlight-rounded.svg'
import auto from './icons/hdr-auto.svg'
import { maskIcon } from './mask-icon'
import { ThemeColorPicker } from './theme-color-picker'
import { Section, Toggle, Size } from './settings-controls'
import { schemes } from './settings-data'
import { themeColors, useLabels, useDarkMode, useThemeConfig } from './preferences'
import { switchScheme } from './theme-transition'
import { recommend } from './settings/recommend'

const icons = { light: maskIcon(sunny), dark: maskIcon(night), auto: maskIcon(auto) }
export function Appearance() {
  const t = useLabels()
  const a = t.appearance
  const { settings: s, update } = useThemeConfig()
  const dark = useDarkMode()
  const colors = themeColors(s)
  function setColor(key: keyof typeof colors, value: string) {
    const color = s.recommendColor ? recommend(value) : value
    if (key === 'primary') update({ themeColor: color })
    else update({ otherColor: { ...s.otherColor, [key]: color } })
  }
  return (
    <>
      <Section title={a.themeSchema.title} className="gap-4">
        <RadioGroup
          className="mx-auto flex h-[37px] w-[214px] max-w-full rounded-md bg-accent p-[3px]"
          aria-label={a.themeSchema.title}
          value={s.themeScheme}
          onValueChange={(themeScheme) => switchScheme(themeScheme)}
        >
          {schemes.map((id) => {
            const Icon = icons[id]
            return (
              <Radio.Root
                key={id}
                value={id}
                className="soy-segment"
                title={a.themeSchema[id]}
                aria-label={a.themeSchema[id]}
              >
                <Icon className="size-4" />
              </Radio.Root>
            )
          })}
        </RadioGroup>
        {!dark && s.layout.mode.includes('vertical') && (
          <Toggle
            label={t.layout.sider.inverted}
            checked={s.sider.inverted}
            onChange={(inverted) => update({ sider: { ...s.sider, inverted } })}
          />
        )}
        <Toggle
          label={a.grayscale}
          checked={s.grayscale}
          onChange={(grayscale) => update({ grayscale })}
        />
        <Toggle
          label={a.colourWeakness}
          checked={s.colourWeakness}
          onChange={(colourWeakness) => update({ colourWeakness })}
        />
      </Section>
      <Section title={a.themeColor.title}>
        <Toggle
          label={a.recommendColor}
          checked={s.recommendColor}
          tip={
            <>
              {a.recommendColorDesc}
              <br />
              <a
                className="underline"
                href="https://uicolors.app/create"
                rel="noreferrer"
                target="_blank"
              >
                https://uicolors.app/create
              </a>
            </>
          }
          onChange={(recommendColor) => update({ recommendColor })}
        />
        {Object.keys(colors)
          .filter((key): key is keyof typeof colors => key in colors)
          .map((key) => (
            <div key={key} className="flex items-center justify-between gap-1">
              <span className="flex flex-wrap items-center gap-2">
                {a.themeColor[key]}
                {key === 'info' && (
                  <label className="flex cursor-pointer items-center gap-2">
                    <Checkbox.Root
                      aria-label={a.themeColor.followPrimary}
                      checked={s.isInfoFollowPrimary}
                      onCheckedChange={(checked) => update({ isInfoFollowPrimary: checked })}
                      className="grid size-4 place-items-center rounded-[2px] border data-checked:border-primary data-checked:bg-primary"
                    >
                      <Checkbox.Indicator>
                        <Check className="size-3.5 text-white" strokeWidth={3} />
                      </Checkbox.Indicator>
                    </Checkbox.Root>
                    {a.themeColor.followPrimary}
                  </label>
                )}
              </span>
              <ThemeColorPicker
                value={colors[key]}
                label={a.themeColor[key]}
                disabled={key === 'info' && s.isInfoFollowPrimary}
                onChange={(color) => setColor(key, color)}
              />
            </div>
          ))}
      </Section>
      <Section title={a.themeRadius.title}>
        <Size
          current={s.themeRadius}
          min={0}
          max={16}
          label={a.themeRadius.title}
          change={(themeRadius) => update({ themeRadius })}
        />
      </Section>
    </>
  )
}
