import { useLayoutEffect } from 'react'
import { useMediaQuery } from 'usehooks-ts'
import { useThemeConfig } from './preferences'

export function useBasicLayout() {
  const isMobile = useMediaQuery('(width < 640px)')
  const layout = useThemeConfig((s) => s.settings.layout.mode)
  const mode: 'vertical' | 'horizontal' =
    isMobile || layout.includes('vertical') ? 'vertical' : 'horizontal'
  const headerProps = {
    showLogo: mode === 'horizontal',
    showHeaderMenu: !isMobile && layout !== 'vertical' && layout !== 'vertical-mix',
    showMenuCollapse: isMobile || layout === 'vertical' || layout === 'top-hybrid-header-first',
  }
  useLayoutEffect(() => {
    if (isMobile) useThemeConfig.setState({ collapsed: true })
  }, [isMobile])
  return { mode, isMobile, headerProps, siderVisible: isMobile || layout !== 'horizontal' }
}
