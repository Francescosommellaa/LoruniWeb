import { LockKeyhole } from 'lucide-react'
import { Input } from '../../src/components/Input'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <Input surface={surface} type="password" label="Password" startIcon={<LockKeyhole />}
    placeholder="Testo di prova" autoComplete="new-password" clearable />
}
