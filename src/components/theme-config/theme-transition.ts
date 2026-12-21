import { flushSync } from 'react-dom'
import { useLayoutEffect } from 'react'
import { useThemeConfig, useDarkMode, themeColors } from './preferences'
import { getColorPalette } from './settings/recommend'
import { presets } from './settings-data'

export function useApplyTheme() {
  const s = useThemeConfig((state) => state.settings)
  const dark = useDarkMode()
  useLayoutEffect(() => {
    const root = document.documentElement
    const previous = {
      dark: root.classList.contains('dark'),
      motion: root.dataset.motion,
      filter: root.style.filter,
    }
    const tokens = s.tokens.light
    const colors = { ...tokens.colors, ...(dark ? s.tokens.dark.colors : {}) }
    const { primary, info, success, warning, error } = themeColors(s)
    const radius = s.themeRadius + 'px'
    const azir =
      s.themeColor === presets.azir.themeColor && s.otherColor.info === presets.azir.otherColor.info
    const vars: Record<string, string> = {
      '--brand': primary,
      '--primary': primary,
      '--color-primary': primary,
      '--color-info': info,
      '--color-success': success,
      '--color-warning': warning,
      '--color-error': error,
      '--color-destructive': error,
      '--color-background': colors.container,
      '--color-muted': colors.layout,
      '--color-foreground': colors['base-text'],
      '--soy-inverted': colors.inverted,
      '--soy-header-shadow': tokens.boxShadow.header,
      '--soy-side-shadow': tokens.boxShadow.sider,
      '--soy-tab-shadow': tokens.boxShadow.tab,
      '--radius': radius,
      '--radius-md': radius,
      '--radius-sm': radius,
      '--radius-lg': azir ? presets.azir.naiveui.Card.borderRadius : radius,
      '--input-radius': azir ? presets.azir.naiveui.Input.borderRadius : radius,
    }
    for (const [key, base] of Object.entries({ primary, info, success, warning, error })) {
      for (const [stop, value] of getColorPalette(base, s.recommendColor)) {
        vars['--color-' + key + '-' + stop] = value
      }
    }
    const saved = Object.keys(vars).map((key) => [key, root.style.getPropertyValue(key)] as const)
    for (const [key, value] of Object.entries(vars)) root.style.setProperty(key, value)
    root.classList.toggle('dark', dark)
    root.style.filter = [
      s.grayscale ? 'grayscale(100%)' : '',
      s.colourWeakness ? 'invert(80%)' : '',
    ]
      .filter(Boolean)
      .join(' ')
    root.dataset.motion = s.page.animate ? s.page.animateMode : 'none'
    return () => {
      for (const [key, value] of saved) root.style.setProperty(key, value)
      root.style.filter = previous.filter
      root.classList.toggle('dark', previous.dark)
      if (previous.motion === undefined) delete root.dataset.motion
      else root.dataset.motion = previous.motion
    }
  }, [s, dark])
}

let activeTransition: ViewTransition | undefined

export function switchScheme(themeScheme: string, origin?: { x: number; y: number }) {
  const root = document.documentElement
  const wasDark = root.classList.contains('dark')
  const dark =
    themeScheme === 'dark' ||
    (themeScheme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches)
  const change = () => useThemeConfig.getState().update({ themeScheme })
  if (
    wasDark === dark ||
    !document.startViewTransition ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    change()
    return
  }
  const bounds = document.activeElement?.getBoundingClientRect()
  const x = origin?.x ?? (bounds ? bounds.left + bounds.width / 2 : innerWidth / 2)
  const y = origin?.y ?? (bounds ? bounds.top + bounds.height / 2 : innerHeight / 2)
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  activeTransition?.skipTransition()
  root.dataset.themeTransition = dark ? 'dark' : 'light'
  const transition = document.startViewTransition(() => flushSync(change))
  activeTransition = transition
  void transition.ready.then(
    () => {
      const clipPath = [
        'circle(0px at ' + x + 'px ' + y + 'px)',
        'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)',
      ]
      root.animate(
        { clipPath: dark ? clipPath : [clipPath[1]!, clipPath[0]!] },
        {
          duration: 400,
          easing: 'ease-in-out',
          pseudoElement: dark ? '::view-transition-new(root)' : '::view-transition-old(root)',
        },
      )
    },
    () => {
      /* A subsequent switch can supersede this animation. */
    },
  )
  void transition.finished.finally(() => {
    if (activeTransition === transition) {
      activeTransition = undefined
      delete root.dataset.themeTransition
    }
  })
}
