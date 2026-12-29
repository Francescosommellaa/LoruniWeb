import { ProgressBar } from '../../src/components/ProgressBar'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <ProgressBar label="Foto elaborate" value={3} max={8} surface={surface} />
}
