import { Checkbox } from '../../src/components/Checkbox'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <Checkbox surface={surface} size="compact" disabled label="Non disponibile" />
    <Checkbox surface={surface} size="compact" disabled indeterminate label="Selezione parziale bloccata" />
    <div data-example="disabled"><Campione surface={surface} /></div>
  </>
}

export function Campione({ surface = 'light', disabled = true }: { surface?: 'light' | 'dark', disabled?: boolean }) {
  return <>
    <Checkbox surface={surface} disabled={disabled} label="Scorza" />
    <Checkbox surface={surface} disabled={disabled} label="Foglie" defaultChecked />
    <Checkbox surface={surface} disabled={disabled} label="Decorazioni" indeterminate />
  </>
}
