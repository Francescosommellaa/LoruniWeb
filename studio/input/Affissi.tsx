import { Input } from '../../src/components/Input'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <Input surface={surface} label="Profilo" prefix="@" placeholder="aurora" autoComplete="off" />
    <Input surface={surface} label="Capienza" suffix="persone" inputMode="numeric" placeholder="12" />
    <Input surface={surface} label="Dominio" prefix="https://" suffix=".it"
      placeholder="esempio" autoCapitalize="none" autoComplete="off" clearable />
  </>
}
