import { ProgressBar } from '../../src/components/ProgressBar'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <ProgressBar label="Sottile" value={60} size="small" surface={surface} />
    <ProgressBar label="Media" value={60} surface={surface} />
    <ProgressBar label="Spessa" value={60} size="large" surface={surface} />
  </>
}
