import type { IconifyJSON } from '@iconify-json/mdi'

// The Vite iconifyPlugin generates this module from the installed icon collections.
// Other TS consumers can use the normal Iconify API when there is no build plugin.
export const offlineIconLoaders: Partial<Record<string, () => Promise<{ default: IconifyJSON }>>> =
  {}
