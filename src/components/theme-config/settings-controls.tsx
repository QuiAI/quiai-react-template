import React, { useState, type ReactNode } from 'react'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Radio } from '@base-ui/react/radio'
import { Tooltip } from '@base-ui/react/tooltip'
import { Select } from '@base-ui/react/select'
import { Switch } from '@base-ui/react/switch'
import { ChevronDown, Minus, Plus, CircleHelp } from 'lucide-react'
import { cn } from '@/sdk/cn'
import { useThemeConfig, useLabels } from './preferences'
import { modes } from './settings-data'
import { useMediaQuery } from 'usehooks-ts'

export function Section({
  title,
  children,
  className,
}: {
  title: string
  children: ReactNode
  className?: string
}) {
  return (
    <section className="flex flex-col gap-4">
      <h3 className="my-6 flex items-center gap-3 text-base leading-[1.6] font-medium before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
        {title}
      </h3>
      <div className={cn('flex flex-col gap-3', className)}>{children}</div>
    </section>
  )
}

function Hint({ text }: { text: ReactNode }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger aria-label="帮助" className="ml-2">
        <CircleHelp size={14} className="fill-current stroke-card" />
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Positioner className="isolate z-[10010] outline-none" sideOffset={5}>
          <Tooltip.Popup className="z-[10010] max-w-64 rounded bg-zinc-800 px-3 py-2 text-sm text-white">
            {text}
            <Tooltip.Arrow className="size-2 rotate-45 bg-zinc-800" />
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  )
}
export function Toggle({
  label,
  checked,
  onChange,
  tip,
}: {
  label: string
  checked: boolean
  onChange: (next: boolean) => void
  tip?: ReactNode
}) {
  return (
    <div className="flex min-h-[22px] items-center justify-between gap-2">
      <span className="flex items-center">
        {label}
        {tip && <Hint text={tip} />}
      </span>
      <Switch.Root
        aria-label={label}
        checked={checked}
        onCheckedChange={onChange}
        className="flex h-[22px] w-10 shrink-0 items-center rounded-full bg-black/14 p-0.5 transition-colors dark:bg-white/20 data-checked:bg-primary dark:data-checked:bg-primary"
      >
        <Switch.Thumb className="size-[18px] rounded-full bg-white shadow-md transition-transform data-checked:translate-x-[18px]" />
      </Switch.Root>
    </div>
  )
}
export function Size({
  label,
  current,
  change,
  step = 1,
  min = 1,
  max = Infinity,
}: {
  label: string
  current: number
  change: (value: number) => void
  step?: number
  min?: number
  max?: number
}) {
  const [draft, setDraft] = useState<string>()
  function commit(value: number) {
    if (Number.isFinite(value)) change(Math.max(min, Math.min(max, Math.round(value))))
    setDraft(undefined)
  }
  return (
    <div className="flex items-center justify-between gap-2">
      {label}
      <div className="flex h-7 w-[120px] shrink-0 items-center rounded-[var(--input-radius)] border px-2 focus-within:border-primary hover:border-primary">
        <input
          aria-label={label}
          className="min-w-0 flex-1 appearance-none outline-none! [&::-webkit-inner-spin-button]:appearance-none [appearance:textfield]"
          type="number"
          step={step}
          min={min}
          max={Number.isFinite(max) ? max : undefined}
          value={draft ?? current}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={(event) => commit(event.target.valueAsNumber)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.currentTarget.blur()
          }}
        />
        {[-1, 1].map((direction) => (
          <button
            type="button"
            key={direction}
            disabled={direction < 0 ? current <= min : current >= max}
            aria-label={label + (direction > 0 ? ' +' : ' −')}
            onClick={() => commit(current + direction * step)}
            className="grid size-5 place-items-center hover:text-primary disabled:opacity-40"
          >
            {direction > 0 ? <Plus className="size-3.5" /> : <Minus className="size-3.5" />}
          </button>
        ))}
      </div>
    </div>
  )
}

export function Choice<T extends string>({
  label,
  value,
  options,
  tip,
  wide = false,
  change,
}: {
  label: string
  value: T
  tip?: string
  wide?: boolean
  options: readonly { value: T; label: string }[]
  change: (v: T) => void
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="flex items-center">
        {label}
        {tip && <Hint text={tip} />}
      </span>
      <Select.Root<T>
        items={options}
        value={value}

        onValueChange={(next) => {
          const option = options.find((item) => item.value === next)
          if (option) change(option.value)
        }}
      >
        <Select.Trigger
          style={{ width: wide ? 210 : 120, maxWidth: '64%' }}
          aria-label={label}
          className="flex h-7 w-[120px] shrink-0 items-center justify-between rounded-[var(--input-radius)] border px-2 hover:border-primary [&>span]:truncate"
        >
          <Select.Value />
          <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner alignItemWithTrigger={false} sideOffset={4} className="z-[10005]">
            <Select.Popup className="max-h-[min(20rem,var(--available-height))] min-w-[max(120px,var(--anchor-width))] overflow-auto rounded bg-popover p-1 text-sm text-popover-foreground shadow-lg">
              <Select.List>
                {options.map((item) => (
                  <Select.Item
                    key={item.value}
                    value={item.value}
                    className="cursor-pointer rounded-sm px-2 py-1.5 outline-none data-highlighted:bg-muted data-selected:text-primary"
                  >
                    <Select.ItemText>{item.label}</Select.ItemText>
                  </Select.Item>
                ))}
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
    </div>
  )
}

export function LayoutCards() {
  const t = useLabels().layout.layoutMode
  const {
    settings: { layout },
    update,
  } = useThemeConfig()
  const mobile = useMediaQuery('(width < 640px)')
  const details: Record<string, string> = { ...t }
  return (
    <RadioGroup
      aria-label={t.title}
      value={layout.mode}
      disabled={mobile}
      onValueChange={(mode) => update({ layout: { ...layout, mode } })}
      className="grid grid-cols-2 gap-x-4 gap-y-3 md:grid-cols-3"
    >
      {modes.map((mode) => {
        const vertical = mode.startsWith('vertical')
        const mixed = vertical && mode !== 'vertical'
        const header = (
          <span
            className={cn(
              'h-4 rounded-[4px]',
              mode === 'vertical' || mode === 'vertical-mix'
                ? 'bg-primary/25'
                : mode === 'top-hybrid-sidebar-first'
                  ? 'bg-primary/45'
                  : 'bg-primary',
            )}
          />
        )
        const sidebar = (
          <span
            className={cn(
              'rounded-[4px]',
              mixed ? 'w-2' : 'w-[18px]',
              mode === 'top-hybrid-header-first' ? 'bg-primary/45' : 'bg-primary',
            )}
          />
        )
        const main = <span className="flex-1 rounded-[4px] bg-primary/25" />
        return (
          <Tooltip.Root key={mode}>
            <Tooltip.Trigger
              render={
                <Radio.Root
                  aria-label={t[mode]}
                  value={mode}
                  className="group flex flex-col items-center"
                >
                  <span
                    className={cn(
                      'flex h-16 w-24 gap-1 rounded-[4px] p-1.5 shadow ring-2 ring-transparent transition-all group-hover:ring-primary group-aria-checked:ring-primary',
                      !vertical && 'flex-col',
                    )}
                  >
                    {vertical ? (
                      <>
                        {sidebar}
                        {mixed && <span className="w-4 rounded-[4px] bg-primary/45" />}
                        <span className="flex flex-1 flex-col gap-1.5">
                          {header}
                          {main}
                        </span>
                      </>
                    ) : (
                      <>
                        {header}
                        <span className="flex flex-1 gap-1.5">
                          {mode !== 'horizontal' && sidebar}
                          {main}
                        </span>
                      </>
                    )}
                  </span>
                  <span className="mt-2 text-xs">{t[mode]}</span>
                </Radio.Root>
              }
            />
            <Tooltip.Portal>
              <Tooltip.Positioner
                className="isolate z-[10010] outline-none"
                side="bottom"
                sideOffset={4}
              >
                <Tooltip.Popup className="z-[10010] max-w-72 rounded bg-zinc-800 px-3 py-2 text-sm text-white">
                  {details[`${mode}_detail`]}
                </Tooltip.Popup>
              </Tooltip.Positioner>
            </Tooltip.Portal>
          </Tooltip.Root>
        )
      })}
    </RadioGroup>
  )
}
