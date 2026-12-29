import { useId } from 'react'

// Keep the smoke texture static. The host moves the whole layer.
export function Vapor({ className, tinted = false }: { className: string, tinted?: boolean }) {
  const id = useId()
  return (
    <svg className={className} aria-hidden="true" width="320" height="180"
      viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
      <filter id={id} colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency=".014 .036" numOctaves="4" seed="23" />
        <feColorMatrix result="vapor" values={`0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 4 0 0 ${tinted ? -2.3 : -1.6}`} />
        {tinted && <>
          <feFlood floodColor="currentColor" />
          <feComposite in2="vapor" operator="in" />
        </>}
      </filter>
      <rect width="100%" height="100%" filter={`url(#${id})`} />
    </svg>
  )
}
