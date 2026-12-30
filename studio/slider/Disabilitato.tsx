import { Slider } from '../../src/components/Slider'

const percent = (n: number) => n + '%'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <Slider label="Non disponibile" surface={surface} size="compact" defaultValue={60} formatValue={percent} disabled />
    <div data-example="disabled"><Campione surface={surface} /></div>
  </>
}

export function Campione({ surface = 'light', disabled = true }: { surface?: 'light' | 'dark', disabled?: boolean }) {
  return <Slider surface={surface} disabled={disabled} label="Livello" defaultValue={60} formatValue={percent} />
}
