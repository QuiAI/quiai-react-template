import { useLayoutEffect } from 'react'
import { useMediaQuery } from 'usehooks-ts'
import { useThemeConfig } from './preferences'

export function useBasicLayout() {
  const isMobile = useMediaQuery('(width < 640px)')
  const layout = useThemeConfig((s) => s.settings.layout.mode)
  const mode: 'vertical' | 'horizontal' = layout.includes('vertical') ? 'vertical' : 'horizontal'
  const headerProps = {
    showLogo: mode === 'horizontal',
    showHeaderMenu: layout !== 'vertical' && layout !== 'vertical-mix',
    showMenuCollapse: layout === 'vertical' || layout === 'top-hybrid-header-first',
  }
  useLayoutEffect(() => {
    if (isMobile) useThemeConfig.setState({ collapsed: true })
  }, [isMobile])
  return { mode, isMobile, headerProps, siderVisible: layout !== 'horizontal' }
}
