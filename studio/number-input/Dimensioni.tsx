import { NumberInput } from '../../src/components/NumberInput'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <NumberInput surface={surface} size="small" label="Bottiglie" defaultValue={6} min={0} />
    <NumberInput surface={surface} size="medium" label="Porzioni per caraffa" defaultValue={4} min={1} />
    <NumberInput surface={surface} label="Posti a sedere" defaultValue={24} min={0} />
  </>
}
