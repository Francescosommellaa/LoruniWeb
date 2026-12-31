import { TimePicker } from '../../src/components/TimePicker'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <TimePicker surface={surface} size="compact" label="Orario archiviato" defaultValue="20:37" disabled />
    <div data-example="disabled"><Campione surface={surface} /></div>
  </>
}

export function Campione({ surface = 'light', disabled = true }: { surface?: 'light' | 'dark', disabled?: boolean }) {
  return <>
    <TimePicker surface={surface} disabled={disabled} label="Apertura" defaultValue="20:37" />
    <TimePicker surface={surface} disabled={disabled} label="Chiusura" placeholder="Scegli l’orario" />
  </>
}
