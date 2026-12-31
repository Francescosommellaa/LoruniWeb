import { MapPin, User } from 'lucide-react'
import { Input } from '../../src/components/Input'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <Input surface={surface} size="medium" label="Autore" startIcon={<User />}
      rounded placeholder="aurora" autoComplete="off" />
    <Input surface={surface} size="medium" label="Indirizzo" endIcon={<MapPin />}
      placeholder="Via Toledo 12" autoComplete="address-line1" />
  </>
}
