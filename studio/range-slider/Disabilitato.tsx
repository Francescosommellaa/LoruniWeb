import { RangeSlider } from '../../src/components/RangeSlider'

const percent = (n: number) => n + '%'
const initial = [25, 75] as const

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <RangeSlider label="Non disponibile" surface={surface} size="compact" defaultValue={initial} formatValue={percent} disabled />
    <div data-example="disabled"><Campione surface={surface} /></div>
  </>
}

export function Campione({ surface = 'light', disabled = true }: { surface?: 'light' | 'dark', disabled?: boolean }) {
  return <RangeSlider surface={surface} disabled={disabled} label="Intervallo" defaultValue={initial} formatValue={percent} />
}
