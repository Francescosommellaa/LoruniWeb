import { useState } from 'react'
import { Moon, Sparkles } from 'lucide-react'
import { Banner } from '../../src/components/Banner'

export function Esempio() {
  const [moon, setMoon] = useState(false)
  return <>
    <Banner disabled title="Luce al tramonto" icon={moon ? Moon : Sparkles} size="small"
      description="La scelta dell’icona è chiusa."
      action={{ label: 'Cambia icona', onClick: () => setMoon(!moon) }} />
    <Banner disabled title="Programma della serata" size="small"
      action={{ label: 'Vedi programma', href: '#programma' }} />
  </>
}
