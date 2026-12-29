import { Switch } from '../../src/components/Switch'

export function Esempio({ surface, disabled }: { surface: 'light' | 'dark', disabled: boolean }) {
  return (
    <>
      <Switch surface={surface} label="Promemoria" disabled={disabled} />
      <Switch surface={surface} label="Notifiche" disabled={disabled} defaultChecked />
    </>
  )
}
