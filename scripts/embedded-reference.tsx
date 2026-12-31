import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Feedback } from '../src/components/Feedback'
import { Fieldset } from '../src/components/Fieldset'
import { Switch } from '../src/components/Switch'
import { themes } from '../src/components/theme-options'
import { BannerReference } from './banner-reference'

// Keep the pending submission and the reactivation controls out of the public examples.
export function Embedded() {
  const surface = document.documentElement.dataset.surface === 'dark' ? 'dark' : 'light'
  const [locked, setLocked] = useState(true)
  const [theme, setTheme] = useState<typeof themes[number]['value']>('system')
  return <>
    <Feedback inline surface={surface} onSubmit={() => new Promise<void>((_, reject) => {
      window.addEventListener('reject-feedback', () => reject(new Error()), { once: true })
    })} />
    <Fieldset legend="Preferenze" surface={surface} disabled={locked}>
      <Switch aria-label="Tema" options={themes} surface={surface} value={theme} onValueChange={setTheme} />
    </Fieldset>
    <Switch aria-label="Riferimento" options={themes} surface={surface} value="system" disabled onValueChange={() => {}} />
    <button onClick={() => setLocked(!locked)}>Cambia disponibilità</button>
  </>
}

const banner = document.getElementById('banner-reference')
const root = createRoot(banner ?? document.getElementById('root')!, { identifierPrefix: 'probe-' })
if (banner || location.hash === '#banner') {
  banner?.addEventListener('dispose', () => root.unmount(), { once: true })
  root.render(<BannerReference />)
} else root.render(<Embedded />)
