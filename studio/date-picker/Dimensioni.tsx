import { DatePicker } from '../../src/components/DatePicker'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <DatePicker surface={surface} size="compact" label="Arrivo" />
    <DatePicker surface={surface} size="default" label="Partenza" />
    <DatePicker surface={surface} size="touch" label="Consegna" />
    <DatePicker surface={surface} size="large" label="Prima apertura" defaultValue="2024-03-01"
      locale="en-GB" showOutsideDays={false} clearable
      description="Calendario in inglese. Vedi solo i giorni del mese aperto." />
  </>
}
