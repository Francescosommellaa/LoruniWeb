import { ActionButton } from '../../src/components/ActionButton'

export function Esempio() {
  return (['small', 'medium', 'large'] as const).map(size =>
    <ActionButton key={size} size={size} action="copy" text={size}
      aria-label={'Copia ' + size} loading />
  )
}
