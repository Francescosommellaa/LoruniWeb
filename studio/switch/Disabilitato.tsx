import { useState } from 'react'
import { Switch } from '../../src/components/Switch'
import { themes } from '../../src/components/theme-options'

const opzioni = [themes[0], { ...themes[1], disabled: true }, themes[2]] as const

export function Esempio({ surface }: { surface: 'light' | 'dark' }) {
  const [tema, impostaTema] = useState<typeof opzioni[number]['value']>('system')

  return (
    <>
      <div className="switch-stack">
        <Switch surface={surface} aria-label="Suono di conferma" disabled />
        <Switch surface={surface} aria-label="Vibrazione al tocco" disabled defaultChecked />
      </div>
      <Switch aria-label="Tema" options={opzioni} size="large"
        surface={surface} value={tema} onValueChange={impostaTema} />
    </>
  )
}
