import { DatePicker } from '../../src/components/DatePicker'

const availability = {
  defaultMonth: '2024-02', minDate: '2024-02-05', maxDate: '2024-03-15', showToday: false,
  isDateDisabled: (date: string) => date === '2024-02-14',
}

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <DatePicker {...availability} surface={surface} size="compact" label="Disponibilità" fullWidth={false}
      selectionOnly description="Solo calendario. Dal 5 febbraio al 15 marzo 2024, escluso il 14 febbraio." />
    <DatePicker {...availability} surface={surface} size="compact" label="Data con limiti" fullWidth={false}
      description="Digita una data con gli stessi limiti di Disponibilità." />
  </>
}
