import { ActionButton } from '../../src/components/ActionButton'

export function Esempio() {
  return (['primary', 'secondary', 'outline', 'ghost'] as const).map(variant =>
    <ActionButton key={variant} action="copy" text={variant}
      variant={variant} aria-label={'Copia ' + variant} disabled />
  )
}
