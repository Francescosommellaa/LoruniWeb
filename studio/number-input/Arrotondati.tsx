import { NumberInput } from '../../src/components/NumberInput'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <NumberInput surface={surface} label="Volume" rounded defaultValue={750} suffix="ml" min={0} step={50} />
    <NumberInput surface={surface} label="Tempo di infusione" rounded defaultValue={15}
      suffix="min" min={0} step={5} dividers={false} />
  </>
}
