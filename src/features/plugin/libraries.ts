const integrity = {
  'swiper@10.3.1/swiper-bundle.min.js':
    'sha384-UpSTlZpLDzenAXs6CRRa5gU7uk1xaEJy+7uIz+c0niFDR3yuAlqzV7w0SgZhmEX3',
  'swiper@10.3.1/swiper-bundle.min.css':
    'sha384-WDy11dc+3v52BOTt9WHuWenX6bjqGVBwYrU4XtgPIrneMtg1bXhpmWEZECSNrasO',
  'vditor@3.9.6/dist/index.min.js':
    'sha384-e0DsTjkiFivKDJss1ftvC9SUcsjHa0o86SafvplxOjlTGGL5fBkfk+TyGkSCPd2L',
  'vditor@3.9.6/dist/index.css':
    'sha384-RcFFJ2TWE1ArZIK1l+cFxWl0psrpAoHdM6NA3wnkDjmKGsCOsPb6yx4NZ7Et4UdW',
  'wangeditor@4.7.15/dist/wangEditor.min.js':
    'sha384-tNtomshQb4Wlhn2R8snHdOOWoDqyR4bMP521ty5yiny/Z+6HrvEz3Y7GK4+etUcR',
  'xgplayer@3.0.9/dist/index.min.js':
    'sha384-8nDibo3rWg4K/IpEJdjroZvQHewboMw6VVSHgNDQK6ExStCtxPbGgJGVf4xp6bvI',
  'xgplayer@3.0.9/dist/index.min.css':
    'sha384-qpcmrq3/Twe0Lp4sBW5b22AABlIp8EVvx7RyPxal7g+HJm1Ygtp/jHWbB8fIs/04',
  '@antv/g2@4.2.10/dist/g2.min.js':
    'sha384-ZjvfWLvb+S2dfwieScL55kwtk229U+6fzjcKyA/HMvpFcPnBEPrrQ4z1+VyhxZPi',
  '@antv/data-set@0.11.8/dist/data-set.js':
    'sha384-7Hp/xT4CXiSXxBpMvXhCREVGS6+QwmXuH8vQb1ymmY65FBtu9jAwyCs7cphdX9Wf',
}

type Resource = keyof typeof integrity
const pending = new Map<Resource, Promise<void>>()

export function loadLibrary(path: Resource) {
  const existing = pending.get(path)
  if (existing) return existing
  const promise = new Promise<void>((resolve, reject) => {
    const url = 'https://cdn.jsdelivr.net/npm/' + path
    const element = path.endsWith('.css')
      ? document.createElement('link')
      : document.createElement('script')
    element.integrity = integrity[path]
    element.crossOrigin = 'anonymous'
    if (element instanceof HTMLLinkElement) {
      element.rel = 'stylesheet'
      element.href = url
    } else element.src = url
    element.addEventListener('load', () => resolve(), { once: true })
    element.addEventListener(
      'error',
      () => {
        element.remove()
        pending.delete(path)
        reject(new Error('加载失败：' + path))
      },
      { once: true },
    )
    document.head.append(element)
  })
  pending.set(path, promise)
  return promise
}
