import { Switch } from '../../src/components/Switch'

export function Esempio({ surface }: { surface: 'light' | 'dark' }) {
  return (
    <>
      <Switch surface={surface} aria-label="Suono di conferma" disabled />
      <Switch surface={surface} aria-label="Vibrazione al tocco" disabled defaultChecked />
    </>
  )
}
