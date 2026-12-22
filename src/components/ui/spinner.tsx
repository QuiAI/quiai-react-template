import * as React from 'react'
import { cn } from '@/sdk/cn'

import { LoaderCircle } from 'lucide-react'

function Spinner({ className, ...props }: React.ComponentProps<'svg'>) {
  return (
    <output aria-label="Loading" className="inline-flex">
      <LoaderCircle
        data-slot="spinner"
        aria-hidden
        className={cn('size-4 motion-safe:animate-spin', className)}
        {...props}
      />
    </output>
  )
}

export { Spinner }
