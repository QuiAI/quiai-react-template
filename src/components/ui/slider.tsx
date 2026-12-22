import * as React from 'react'
import { Slider as SliderPrimitive } from '@base-ui/react/slider'
import { cn } from '@/sdk/cn'

type StyledProps<T> = Omit<T, 'className'> & { className?: string }

function Slider<Value extends number | readonly number[] = number>({
  className,
  trackProps,
  thumbProps,
  controlClassName,
  showIndicator = true,
  defaultValue,
  value,
  min = 0,
  max = 100,
  ...props
}: StyledProps<SliderPrimitive.Root.Props<Value>> & {
  trackProps?: StyledProps<SliderPrimitive.Track.Props>
  thumbProps?: StyledProps<SliderPrimitive.Thumb.Props>
  controlClassName?: string
  showIndicator?: boolean
}): React.JSX.Element {
  const values = Array.isArray(value)
    ? value
    : Array.isArray(defaultValue)
      ? defaultValue
      : [value ?? defaultValue ?? min]

  return (
    <SliderPrimitive.Root<Value>
      className={cn('data-horizontal:w-full data-vertical:h-full', className)}
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      thumbAlignment="center"
      {...props}
    >
      <SliderPrimitive.Control
        className={cn(
          'relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col',
          controlClassName,
        )}
      >
        <SliderPrimitive.Track
          data-slot="slider-track"
          {...trackProps}
          className={cn(
            'relative grow overflow-hidden rounded-full bg-muted select-none data-horizontal:h-1.5 data-horizontal:w-full data-vertical:h-full data-vertical:w-1.5',
            trackProps?.className,
          )}
        >
          {showIndicator && (
            <SliderPrimitive.Indicator
              data-slot="slider-range"
              className="bg-primary select-none data-horizontal:h-full data-vertical:w-full"
            />
          )}
        </SliderPrimitive.Track>
        {Array.from({ length: values.length }, (_, index) => (
          <SliderPrimitive.Thumb
            data-slot="slider-thumb"
            key={index}
            {...thumbProps}
            className={cn(
              'block size-4 shrink-0 rounded-full border border-primary bg-white shadow-sm ring-ring/50 transition-[color,box-shadow] select-none hover:ring-4 focus-visible:ring-4 focus-visible:outline-hidden disabled:pointer-events-none disabled:opacity-50',
              thumbProps?.className,
            )}
          />
        ))}
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

export { Slider }
