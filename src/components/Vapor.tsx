import { useId, type Ref } from 'react'

// The theme uses the full texture. Skeleton reveals it along two soft trails.
export function Vapor({ className, tinted = false, ref }: { className: string, tinted?: boolean, ref?: Ref<SVGSVGElement> }) {
  const id = useId()
  return (
    <svg ref={ref} className={className} aria-hidden="true" width="320" height="180"
      viewBox={tinted ? '0 0 160 60' : '0 0 320 180'} preserveAspectRatio={tinted ? 'none' : 'xMidYMid slice'}>
      <filter id={id} colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency=".014 .036" numOctaves="4" seed="23" />
        <feColorMatrix result="vapor" values={`0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  ${tinted ? '0 3 0 0 -.94' : '0 4 0 0 -1.6'}`} />
        {tinted && <>
          <feFlood floodColor="currentColor" />
          <feComposite in2="vapor" operator="in" />
        </>}
      </filter>
      {tinted && <mask id={id + '-trails'} fill="none" stroke="white" strokeLinejoin="round">
        <defs>
          <path id={id + '-core'} />
          <path id={id + '-fold'} />
        </defs>
        <use href={'#' + id + '-core'} strokeWidth="16" opacity=".11" />
        <use href={'#' + id + '-core'} strokeWidth="5" />
        <use href={'#' + id + '-fold'} strokeWidth="3.5" opacity=".68" />
      </mask>}
      <rect width="100%" height="100%" filter={`url(#${id})`}
        mask={tinted ? `url(#${id}-trails)` : undefined} />
    </svg>
  )
}
