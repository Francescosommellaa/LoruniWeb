import '../styles/materials.css'
import './Separatore.css'

type SeparatoreProps = {
  orientation?: 'horizontal' | 'vertical'
  decorative?: boolean
}

export function Separatore({ orientation = 'horizontal', decorative = true }: SeparatoreProps) {
  return (
    <span className="loruni-separatore" data-orientation={orientation}
      aria-hidden={decorative || undefined}
      role={decorative ? undefined : 'separator'}
      aria-orientation={decorative ? undefined : orientation} />
  )
}
