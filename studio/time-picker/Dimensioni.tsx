import { TimePicker } from '../../src/components/TimePicker'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <TimePicker surface={surface} size="compact" label="Arrivo" />
    <TimePicker surface={surface} size="default" label="Partenza" />
    <TimePicker surface={surface} size="touch" label="Consegna" />
    <TimePicker surface={surface} size="large" label="Aperitivo" placeholder="Scegli l’orario"
      minTime="17:30" maxTime="20:00" minuteStep={5} clearable
      description="Dalle 17:30 alle 20:00, ogni cinque minuti. Adesso è disponibile solo se rispetta questi limiti." />
  </>
}
