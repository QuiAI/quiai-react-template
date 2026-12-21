export function createDataSource() {
  return Array.from({ length: 100 }, (_, index) => ({
    name: 'Name' + index,
    age: Math.floor(Math.random() * 10 + 20),
    address: '中国',
  }))
}

// soybean-admin 的第 5、7 级调色板，分别用于悬停和按下。
function palette(hex: string, light: boolean) {
  const [r, g, b] = [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ] as const
  const max = Math.max(r, g, b)
  const delta = max - Math.min(r, g, b)
  let hue = 0
  if (delta) {
    if (max === r) hue = (g - b) / delta
    else if (max === g) hue = (b - r) / delta + 2
    else hue = (r - g) / delta + 4
  }
  hue = Math.round((hue * 60 + 360) % 360)
  const step = hue >= 60 && hue <= 240 ? 2 : -2
  const h = (hue + (light ? -step : step) + 360) % 360
  const saturation = max ? Math.round((delta / max) * 100) : 0
  const s = saturation ? Math.min(100, Math.max(6, saturation + (light ? -16 : 5))) : 0
  const v = Math.min(100, Math.max(0, Math.round((max / 255) * 100) + (light ? 5 : -15)))
  function channel(offset: number) {
    const k = (offset + h / 60) % 6
    const value = (v / 100) * (1 - (s / 100) * Math.max(0, Math.min(k, 4 - k, 1)))
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, '0')
  }
  return '#' + channel(5) + channel(3) + channel(1)
}

export function themeColors(primary: string) {
  const info = palette(primary, false)
  return {
    '--demo-primary': primary,
    '--demo-hover': palette(primary, true),
    '--demo-pressed': info,
    '--info-hover': palette(info, true),
    '--info-pressed': palette(info, false),
  }
}
