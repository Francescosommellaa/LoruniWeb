import { Globe, Phone } from 'lucide-react'
import { Input } from '../../src/components/Input'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <Input surface={surface} type="tel" size="medium" label="Telefono" startIcon={<Phone />}
      placeholder="+39" autoComplete="tel" inputMode="tel" minLength={5} maxLength={20} />
    <Input surface={surface} type="url" size="medium" label="Sito web" endIcon={<Globe />}
      placeholder="https://example.org" autoComplete="url" />
  </>
}
