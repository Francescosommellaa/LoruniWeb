import { useRef, useState } from 'react'
import { Banner } from '../../src/components/Banner'
import { Button } from '../../src/components/Button'

export function Esempio({ onDismiss }: { onDismiss?: () => void }) {
  const [visible, setVisible] = useState(true)
  const toggle = useRef<HTMLButtonElement>(null)

  function dismiss() {
    setVisible(false)
    toggle.current?.focus({ preventScroll: true })
    onDismiss?.()
  }

  return <>
    <div className="banner-preview">
      <Banner title="Carta aggiornata" description="Scopri i tre nuovi cocktail di stagione."
        dismissible visible={visible} onDismiss={dismiss} />
    </div>
    <Button ref={toggle} variant="outline" onClick={() => setVisible(!visible)}>
      {visible ? 'Nascondi banner' : 'Mostra banner'}
    </Button>
  </>
}
