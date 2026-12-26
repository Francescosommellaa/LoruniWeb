import sizes from './brand-sizes.json'

type BrandProps = {
  variant?: Exclude<keyof typeof sizes, 'solid'>
  /** ink on light surfaces, paper on dark surfaces. */
  tone?: 'ink' | 'paper'
  background?: 'transparent' | 'solid'
  decorative?: boolean
  className?: string
}

export function Brand({
  variant = 'full', tone = 'ink', background = 'transparent', decorative = false, className,
}: BrandProps) {
  const solid = background === 'solid'
  const symbol = variant === 'icon' || variant === 'outline'
  return (
    <img
      src={`${import.meta.env.BASE_URL}brand/${variant}-${tone}${solid ? '-solid' : ''}.svg`}
      {...sizes[solid ? 'solid' : variant]}
      className={className}
      alt={decorative ? '' : symbol ? 'Simbolo Loruni' : 'Loruni'}
      aria-hidden={decorative || undefined}
      decoding="async"
      draggable={false}
    />
  )
}

export { Brand as Logo }
