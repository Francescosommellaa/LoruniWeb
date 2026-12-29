import { Input } from '../../src/components/Input'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <Input surface={surface} label="pH della miscela" required
    placeholder="Es. 3,5" inputMode="decimal" autoComplete="off" />
}
