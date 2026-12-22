import React from 'react'
export function maskIcon(url: string) {
  return function ThemeIcon({ className }: { className?: string }) {
    return (
      <span
        aria-hidden="true"
        className={className}
        style={{
          display: 'inline-block',
          backgroundColor: 'currentColor',
          mask: 'url("' + url + '") center / contain no-repeat',
        }}
      />
    )
  }
}
