import { Input } from '../../src/components/Input'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <Input surface={surface} size="small" label="Sigla" placeholder="LR" autoComplete="off" />
    <Input surface={surface} size="medium" label="Città" placeholder="Napoli" autoComplete="off" />
    <Input surface={surface} label="Nome" placeholder="Aurora" autoComplete="given-name" clearable />
  </>
}
