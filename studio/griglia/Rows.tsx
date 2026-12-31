import { Griglia } from '../../src/components/Griglia'

export function Esempio({ surface }: { surface: 'light' | 'dark' }) {
  return (
    <Griglia surface={surface} columns={12} rows={3} hideColumnGuides />
  )
}
