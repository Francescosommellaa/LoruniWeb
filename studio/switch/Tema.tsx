import { useState } from 'react'
import { ThemeSwitch } from '../../src/components/ThemeSwitch'

const nomi = { system: 'Sistema', light: 'Chiaro', dark: 'Scuro' }

export function Esempio({ surface }: { surface: 'light' | 'dark' }) {
  const [tema, impostaTema] = useState<keyof typeof nomi>('system')

  return (
    <>
      <ThemeSwitch surface={surface} value={tema} onChange={impostaTema} />
      <output>{nomi[tema]}</output>
    </>
  )
}
