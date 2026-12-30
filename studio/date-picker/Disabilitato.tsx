import { DatePicker } from '../../src/components/DatePicker'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <DatePicker surface={surface} size="compact" label="Data archiviata" defaultValue="2024-02-29" disabled />
    <div data-example="disabled"><Campione surface={surface} /></div>
  </>
}

export function Campione({ surface = 'light', disabled = true }: { surface?: 'light' | 'dark', disabled?: boolean }) {
  return <>
    <DatePicker surface={surface} disabled={disabled} label="Data di apertura" defaultValue="2024-02-29" />
    <DatePicker surface={surface} disabled={disabled} label="Dal calendario" selectionOnly defaultValue="2024-02-29" />
  </>
}
