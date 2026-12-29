import { ProgressBar } from '../../src/components/ProgressBar'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <ProgressBar label="Metà" value={60} width="50%" surface={surface} />
    <ProgressBar label="Tre quarti" value={60} width="75%" surface={surface} />
    <ProgressBar label="Intera" value={60} surface={surface} />
  </>
}
