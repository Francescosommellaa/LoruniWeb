import { Globe, User } from 'lucide-react'
import { Input } from '../../src/components/Input'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <Input surface={surface} size="medium" label="Autore" startIcon={<User />}
      rounded prefix="@" dividers={false} placeholder="aurora" autoComplete="off" />
    <Input surface={surface} type="url" size="medium" label="Link completo" endIcon={<Globe />}
      placeholder="https://example.org" autoComplete="url" />
  </>
}
