import * as React from 'react'
import { cn } from '@/sdk/cn'

import { LoaderCircle } from 'lucide-react'

function Spinner({ className, ...props }: React.ComponentProps<'svg'>) {
  return (
    <LoaderCircle
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      className={cn('size-4 motion-safe:animate-spin', className)}
      {...props}
    />
  )
}

export { Spinner }
