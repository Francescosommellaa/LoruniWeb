import { useState } from 'react'
import { Moon, Sparkles } from 'lucide-react'
import { Banner } from '../../src/components/Banner'

export function Esempio() {
  const [moon, setMoon] = useState(false)
  return <>
    <Banner title="Luce al tramonto" icon={moon ? Moon : Sparkles} size="small"
      action={{ label: 'Cambia icona', disabled: true, onClick: () => setMoon(!moon) }} />
    <Banner title="Luce al tramonto" size="small"
      action={{ label: 'Vedi programma', href: '#programma', disabled: true }} />
  </>
}
