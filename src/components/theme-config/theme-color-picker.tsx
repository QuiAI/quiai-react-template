import React, { useState, type PointerEvent } from 'react'
import { Popover } from '@base-ui/react/popover'
import { Slider } from '@base-ui/react/slider'
import {
  type HSV,
  toHSV,
  hsl2hsv,
  rgb2hsv,
  hsv2hsl,
  hsv2rgb,
  toHexString,
  toRgbString,
  toHslString,
} from './settings/color-space'

import { swatches } from './settings-data'

type PickerProps = { value: string; onChange: (value: string) => void }

function clamp(value: number, max = 100) {
  return Math.min(max, Math.max(0, value))
}

function PickerPanel({ value, onChange }: PickerProps) {
  const [mode, setMode] = useState(
    value.startsWith('rgb') ? 'RGB' : value.startsWith('hsl') ? 'HSL' : 'HEX',
  )
  // Keep the selected hue when saturation or brightness drops to zero.
  const [hsv, setHsv] = useState(() => toHSV(value))
  const [h, s, v] = hsv
  const rgb = hsv2rgb(...hsv)
  const fields =
    mode === 'HEX' ? [toHexString(rgb)] : (mode === 'HSL' ? hsv2hsl(...hsv) : rgb).map(Math.round)
  function commit(next: HSV) {
    setHsv(next)
    const color = hsv2rgb(...next)
    onChange(
      mode === 'HEX'
        ? toHexString(color)
        : mode === 'RGB'
          ? toRgbString(color)
          : toHslString(hsv2hsl(...next)),
    )
  }
  function sample(event: PointerEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect()
    const saturation = clamp((100 * (event.clientX - bounds.left)) / bounds.width)
    const brightness = clamp((100 * (bounds.bottom - event.clientY)) / bounds.height)
    commit([h, saturation, brightness])
  }
  function edit(index: number, input: string) {
    if (mode === 'HEX') {
      const hex = input.trim().replace(/^#/, '')
      if (/^(?:[a-f\d]{3}|[a-f\d]{6})$/i.test(hex)) commit(toHSV('#' + hex))
      return
    }
    if (!input.trim() || !Number.isFinite(Number(input))) return
    const channels = mode === 'RGB' ? rgb : hsv2hsl(...hsv)
    channels[index] = clamp(Number(input), mode === 'RGB' ? 255 : index === 0 ? 360 : 100)
    commit(mode === 'RGB' ? rgb2hsv(...channels) : hsl2hsv(...channels))
  }
  return (
    <>
      <div
        className="relative mb-2 h-[180px] touch-none cursor-crosshair shadow-inner"
        style={{
          background:
            'linear-gradient(transparent,black),linear-gradient(to right,white,transparent),hsl(' +
            h +
            ' 100% 50%)',
        }}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          sample(event)
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) sample(event)
        }}
      >
        <span
          className="pointer-events-none absolute size-3 -translate-1/2 rounded-full border-2 border-white shadow"
          style={{ left: s + '%', top: 100 - v + '%', backgroundColor: value }}
        />
      </div>
      <Slider.Root
        className="relative mb-2 flex h-3 w-full touch-none items-center"
        min={0}
        max={360}
        value={h}
        onValueChange={(hue) => commit([hue, s, v])}
      >
        <Slider.Control className="relative flex size-full touch-none items-center">
          <Slider.Track
            className="size-full rounded-sm shadow-inner"
            style={{
              background: 'linear-gradient(to right, red, yellow, lime, cyan, blue, magenta, red)',
            }}
          />
          <Slider.Thumb
            aria-label="色相"
            className="block h-4 w-2 rounded-sm border-2 border-white shadow"
            style={{ background: 'hsl(' + h + ' 100% 50%)' }}
          />
        </Slider.Control>
      </Slider.Root>
      <div className="flex h-7 items-stretch text-sm">
        <button
          type="button"
          className="w-14 shrink-0 text-left"
          aria-label="切换颜色格式"
          onClick={() => setMode(mode === 'HEX' ? 'HSL' : mode === 'HSL' ? 'RGB' : 'HEX')}
        >
          {mode}
        </button>
        {fields.map((field, index) => {
          const label = mode === 'HEX' ? mode : mode.charAt(index)
          return (
            <input
              key={label + field}
              aria-label={label}
              className="min-w-0 flex-1 border text-center first-of-type:rounded-l-[3px] last:rounded-r-[3px] focus:border-primary"
              defaultValue={field}
              onBlur={(event) => {
                if (event.currentTarget.value !== String(field))
                  edit(index, event.currentTarget.value)
                event.currentTarget.value = String(field)
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') event.currentTarget.blur()
              }}
            />
          )
        })}
      </div>
    </>
  )
}

export function ThemeColorPicker(props: PickerProps & { label: string; disabled?: boolean }) {
  const [version, setVersion] = useState(0)
  const lightness = hsv2hsl(...toHSV(props.value))[2]
  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label={props.label}
        disabled={props.disabled}
        className="flex h-[34px] w-[90px] shrink-0 items-center rounded-[var(--input-radius)] border p-1 hover:border-primary disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span
          className="w-full truncate text-center leading-[26px]"
          style={{ backgroundColor: props.value, color: lightness > 50 ? 'black' : 'white' }}
        >
          {props.value}
        </span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          className="isolate z-[10004] outline-none"
          align="end"
          sideOffset={4}
          collisionPadding={8}
        >
          <Popover.Popup
            aria-label={props.label}
            className="z-[10004] w-60 rounded-[3px] bg-popover p-3 text-popover-foreground shadow-xl"
          >
            <PickerPanel key={version} {...props} />
            <div className="mt-2 grid grid-cols-8 gap-2">
              {swatches.map((color) => (
                <button
                  key={color}
                  aria-label={color}
                  className="size-5 rounded-sm"
                  style={{ backgroundColor: color }}
                  onClick={() => {
                    props.onChange(color)
                    setVersion((v) => v + 1)
                  }}
                />
              ))}
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
