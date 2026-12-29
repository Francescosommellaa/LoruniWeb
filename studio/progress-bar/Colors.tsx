import { ProgressBar } from '../../src/components/ProgressBar'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <ProgressBar label="Neutro" value={60} surface={surface} />
    <ProgressBar label="Supporto" value={60} tone="support" surface={surface} />
    <ProgressBar label="Informazione" value={60} tone="info" surface={surface} />
  </>
}
