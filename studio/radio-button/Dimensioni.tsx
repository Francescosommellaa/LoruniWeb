import { RadioButton, RadioGroup } from '../../src/components/RadioButton'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const title = 'radio-' + surface
  return <>
    <RadioGroup surface={surface} label="Formato" name={title + '-formato'} size="compact"
      orientation="horizontal" defaultValue="corto">
      <RadioButton value="corto" label="Corto" />
      <RadioButton value="lungo" label="Lungo" />
    </RadioGroup>
    <RadioGroup surface={surface} label="Temperatura" orientation="horizontal" defaultValue="freddo">
      <RadioButton value="freddo" label="Freddo" />
      <RadioButton value="caldo" label="Caldo" />
    </RadioGroup>
    <RadioGroup surface={surface} label="Dose" size="touch" orientation="horizontal" defaultValue="singola">
      <RadioButton value="singola" label="Singola" />
      <RadioButton value="doppia" label="Doppia" />
    </RadioGroup>
    <RadioGroup surface={surface} label="Acqua" size="large" orientation="horizontal" defaultValue="naturale">
      <RadioButton value="naturale" label="Naturale" />
      <RadioButton value="frizzante" label="Frizzante" />
    </RadioGroup>
  </>
}
