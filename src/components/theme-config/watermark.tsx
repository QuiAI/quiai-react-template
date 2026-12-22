import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useDarkMode, type Preferences } from './preferences'

function formattedTime(date: Date, format: string) {
  const units: Record<string, number> = {
    YYYY: date.getFullYear(),
    MM: date.getMonth() + 1,
    DD: date.getDate(),
    HH: date.getHours(),
    mm: date.getMinutes(),
    ss: date.getSeconds(),
  }
  return format.replace(/YYYY|MM|DD|HH|mm|ss/g, (key) => String(units[key]).padStart(2, '0'))
}
export function Watermark({
  options,
  userName,
}: {
  options: Preferences['watermark']
  userName?: string
}) {
  const dark = useDarkMode()
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    if (!options.enableTime) return undefined
    const initial = window.requestAnimationFrame(() => setNow(new Date()))
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => {
      window.cancelAnimationFrame(initial)
      window.clearInterval(timer)
    }
  }, [options.enableTime])
  const text =
    options.enableUserName && userName
      ? userName
      : options.enableTime
        ? formattedTime(now, options.timeFormat)
        : options.text
  return createPortal(
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[9990] grid auto-rows-[150px] overflow-hidden text-sm opacity-[0.085] select-none"
      style={{
        gridTemplateColumns: 'repeat(auto-fit,minmax(min(230px,100vw),1fr))',
        color: dark ? 'white' : 'black',
      }}
      data-watermark={text}
    >
      {Array.from({ length: 120 }, (_, i) => (
        <span key={i} className="m-auto max-w-full -rotate-20 truncate">
          {text}
        </span>
      ))}
    </div>,
    document.body,
  )
}
