import { Search } from 'lucide-react'
import { Input } from '../../src/components/Input'

type Props = { surface?: 'light' | 'dark', disabled?: boolean }

export function Esempio({ surface = 'light', disabled = true }: Props) {
  return <Input surface={surface} label="Disabilitato" defaultValue="Vermilion"
    startIcon={<Search />} prefix="#" clearable disabled={disabled} />
}
