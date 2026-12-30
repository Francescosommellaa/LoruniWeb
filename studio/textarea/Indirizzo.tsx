import { Textarea } from '../../src/components/Textarea'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <Textarea surface={surface} label="Indirizzo" name="street-address" autoComplete="street-address"
    placeholder="Via delle Arance, 8" minRows={2} showCount />
}
