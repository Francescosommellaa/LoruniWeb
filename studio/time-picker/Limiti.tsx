import { TimePicker } from '../../src/components/TimePicker'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <TimePicker surface={surface} size="compact" label="Turno notturno" fullWidth={false}
    defaultValue="23:45" minTime="22:15" maxTime="02:30" allowOvernight
    minuteStep={15} isTimeDisabled={time => time === '00:15'} showNow={false}
    description="Dalle 22:15 alle 02:30, ogni quarto d’ora. Le 00:15 sono escluse." />
}
