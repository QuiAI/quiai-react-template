import React from 'react'
import { LoaderCircle } from 'lucide-react'
import { cn } from '@/sdk/cn'

interface LoadingProps {
  text?: string
  iconOnly?: boolean
  className?: string
}

export function Loading({ text = '正在加载…', iconOnly = false, className }: LoadingProps) {
  const spinner = (
    <LoaderCircle
      data-slot="loading-spinner"
      aria-hidden
      className={cn(
        'shrink-0 motion-safe:animate-spin',
        iconOnly ? 'size-4' : 'size-5',
        iconOnly && className,
      )}
    />
  )
  if (iconOnly) return spinner

  return (
    <output
      data-slot="loading"
      className={cn(
        'flex flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground',
        className,
      )}
    >
      {spinner}
      <span className="wrap-anywhere">{text}</span>
    </output>
  )
}
