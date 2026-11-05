type BrandProps = {
  variant?: 'full' | 'wordmark' | 'icon'
  /** ink for a light surface; paper for a dark surface. */
  tone?: 'ink' | 'paper'
  decorative?: boolean
  className?: string
}

const dimensions = {
  full: { width: 291, height: 62 },
  wordmark: { width: 227, height: 62 },
  icon: { width: 74, height: 122 },
} as const

/** Uses the supplied artwork. Layout and display size belong to the consumer. */
export function Brand({
  variant = 'full', tone = 'ink', decorative = false, className,
}: BrandProps) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}brand/${variant}-${tone}.svg`}
      {...dimensions[variant]}
      className={className}
      alt={decorative ? '' : variant === 'icon' ? 'Simbolo Loruni' : 'Loruni'}
      aria-hidden={decorative || undefined}
      decoding="async"
      draggable={false}
    />
  )
}
