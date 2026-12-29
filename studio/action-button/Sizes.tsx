import { ActionButton } from '../../src/components/ActionButton'

export function Esempio() {
  return <>
    <ActionButton action="copy" text="S" size="small" aria-label="Copia S" />
    <ActionButton action="copy" text="M" size="medium" aria-label="Copia M" />
    <ActionButton action="copy" text="L" size="large" aria-label="Copia L" />
  </>
}
