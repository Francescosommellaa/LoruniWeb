import { useState } from 'react'
import { Switch } from '../../src/components/Switch'
import { themes } from '../../src/components/theme-options'

export function Esempio({ surface }: { surface: 'light' | 'dark' }) {
  const [tema, impostaTema] = useState<typeof themes[number]['value']>('system')

  return <Switch aria-label="Tema" options={themes} size="large"
    surface={surface} value={tema} onValueChange={impostaTema} />
}
