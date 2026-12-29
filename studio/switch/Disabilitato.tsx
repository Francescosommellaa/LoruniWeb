import { Switch } from '../../src/components/Switch'

export function Esempio({ surface }: { surface: 'light' | 'dark' }) {
  return (
    <>
      <Switch surface={surface} label="Suono di conferma" disabled />
      <Switch surface={surface} label="Vibrazione al tocco" disabled defaultChecked />
    </>
  )
}
