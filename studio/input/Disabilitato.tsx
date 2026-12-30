import { Search } from 'lucide-react'
import { Input } from '../../src/components/Input'
import { phonePrefix, webDomain, webExtension } from '../../src/components/input-segments'

type Props = { surface?: 'light' | 'dark', disabled?: boolean }

export function Esempio({ surface = 'light', disabled = true }: Props) {
  return <>
    <Input surface={surface} label="Disabilitato" defaultValue="Vermilion"
      prefix="#" clearable disabled={disabled} />
    <Input surface={surface} type="email" label="Indirizzo email" placeholder="nome@example.org"
      autoComplete="off" disabled={disabled} />
    <Input surface={surface} type="tel" size="medium" label="Numero di telefono" defaultValue="333 123 4567"
      segment={{ ...phonePrefix, label: 'Prefisso del numero' }} disabled={disabled} />
    <Input surface={surface} size="medium" label="Dominio web" defaultValue="esempio" {...webDomain()}
      segment={{ ...webExtension, label: 'Estensione del dominio' }} disabled={disabled} />
    <Input surface={surface} type="password" label="Chiave di accesso" defaultValue="Campione"
      autoComplete="off" disabled={disabled} />
    <Input surface={surface} type="search" label="Ricerca bloccata" defaultValue="Lime"
      startIcon={<Search />} disabled={disabled} />
  </>
}
