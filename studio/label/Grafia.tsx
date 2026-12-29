import { TextInput } from '../../src/components/TextInput'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <TextInput surface={surface} label="pH della miscela" required
    placeholder="Es. 3,5" inputMode="decimal" autoComplete="off" />
}
