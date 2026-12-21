export function isPC(agentName = globalThis.navigator?.userAgent ?? '') {
  const agents = [
    'Android',
    'iPhone',
    'webOS',
    'BlackBerry',
    'SymbianOS',
    'Windows Phone',
    'iPad',
    'iPod',
  ]

  const isMobile = agents.some((agent) => agentName.includes(agent))

  return !isMobile
}
