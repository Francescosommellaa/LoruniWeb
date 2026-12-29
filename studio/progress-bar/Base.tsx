import { ProgressBar } from '../../src/components/ProgressBar'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <ProgressBar label="Caricamento della carta" value={60} surface={surface} />
}
