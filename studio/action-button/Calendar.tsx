import { CalendarDays } from 'lucide-react'
import { ActionButton } from '../../src/components/ActionButton'
import { DateCalendar } from '../../src/components/DateCalendar'
import { displayDate, todayLocal } from '../../src/components/calendar-date'
import { useExamplePicker } from './useExamplePicker'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const today = todayLocal()
  const { bar, trigger, panel } = useExamplePicker('della serata', today)

  return <div {...bar} className="action-bar loruni-field" data-surface={surface}>
    <output className="sr-only">{displayDate(panel.selected)}</output>
    <ActionButton action="dialog" variant="outline" icon={<CalendarDays />}
      aria-label="Scegli la data" {...trigger} />
    <DateCalendar {...panel} initial={panel.selected} today={today} surface={surface}
      locale="it-IT" showToday showOutsideDays />
  </div>
}
