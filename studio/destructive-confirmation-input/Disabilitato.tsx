import { DestructiveConfirmationInput } from '../../src/components/DestructiveConfirmationInput'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <DestructiveConfirmationInput surface={surface} verificationPhrase="Alba"
    value="Al" disabled />
}
