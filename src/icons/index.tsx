import { forwardRef, type AriaAttributes } from 'react'

type IconProps = Pick<AriaAttributes, 'aria-label' | 'aria-hidden'> & {
  className?: string
  size?: number | string
}

// Keep each original in its own SVG document so gradient and clip IDs never collide.
// Pass a local .svg?no-inline import and create the component once at module scope.
export function createLoruniIcon(src: string) {
  return forwardRef<SVGSVGElement, IconProps>(function LoruniIcon({
    size = 24, className, 'aria-label': label, 'aria-hidden': hidden,
  }, ref) {
    const name = label?.trim() || undefined
    return (
      <svg ref={ref} className={className} width={size} height={size} viewBox="0 0 24 24"
        role={name ? 'img' : undefined} aria-label={name} aria-hidden={hidden ?? !name} focusable="false">
        <image href={src} width="24" height="24" />
      </svg>
    )
  })
}
