import { NumberInput } from '../../src/components/NumberInput'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <NumberInput surface={surface} label="Fuori intervallo" defaultValue={11}
      min={1} max={10} errorMessage="Scegli da 1 a 10 porzioni." />
    <NumberInput surface={surface} label="Peso netto" required placeholder="0,00"
      min={0} precision={2} suffix="kg" step={0.1} clearable showControls={false}
      errorMessage="Inserisci un peso positivo o zero con al massimo due decimali." />
  </>
}
