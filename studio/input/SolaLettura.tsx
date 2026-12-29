import { Input } from '../../src/components/Input'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <Input surface={surface} label="In sola lettura" defaultValue="Vermilion" readOnly clearable />
}
