import { choices } from '../drink-options'
import { Select } from '../../src/components/Select'

const languages = choices('Italiano', 'Inglese')

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <Select surface={surface} label="Lingua" defaultValue="Italiano" options={languages} size="compact" disabled />
    <div data-example="disabled"><Campione surface={surface} /></div>
  </>
}

export function Campione({ surface = 'light', disabled = true }: { surface?: 'light' | 'dark', disabled?: boolean }) {
  return <Select surface={surface} disabled={disabled} label="Lingua del menu" defaultValue="Italiano" options={languages} />
}
