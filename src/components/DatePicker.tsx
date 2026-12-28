import { useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { DateCalendar } from './DateCalendar'
import { allowed, displayDate, editDate, parseDate, todayLocal, valid, type DateLimits } from './calendar-date'
import { PickerField, type PickerProps } from './PickerField'

export type DatePickerProps = DateLimits & PickerProps & {
  selectionOnly?: boolean
  defaultMonth?: string
  locale?: string
  showToday?: boolean
  showOutsideDays?: boolean
}

const display = (value: string) => valid(value) ? displayDate(value) : value

export function DatePicker(props: DatePickerProps) {
  const {
    defaultMonth, locale = 'it-IT', showToday = true, showOutsideDays = true, minDate, maxDate,
    placeholder = props.selectionOnly ? 'Scegli una data' : 'GG/MM/AAAA', onOpenChange,
  } = props
  const [today, setToday] = useState(todayLocal)
  return <PickerField {...props} placeholder={placeholder} popupName="calendario" icon={CalendarDays}
    separator="/" display={display} parse={parseDate} edit={editDate} allowed={date => allowed(date, props)}
    onOpenChange={open => {
      if (open) setToday(todayLocal())
      onOpenChange?.(open)
    }}
    messages={{
      malformed: 'Inserisci una data valida in GG/MM/AAAA.', unavailable: 'Questa data non è disponibile.',
      required: 'Inserisci una data.', invalid: 'Verifica la data.', confirm: 'Conferma la data con Invio.',
    }}>
    {panel => {
      const month = defaultMonth?.length === 7 ? defaultMonth + '-01' : defaultMonth
      let initial = valid(panel.selected) ? panel.selected : month && valid(month) ? month : today
      if (minDate && valid(minDate) && initial < minDate) initial = minDate
      if (maxDate && valid(maxDate) && initial > maxDate) initial = maxDate
      return <DateCalendar {...panel} surface={props.surface} {...{ initial, today, locale, showToday, showOutsideDays,
        minDate, maxDate, isDateDisabled: props.isDateDisabled }} />
    }}
  </PickerField>
}
