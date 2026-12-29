import { useState } from 'react'
import { Button } from '../../src/components/Button'
import { Toast } from '../../src/components/Toast'

export function Esempio() {
  const [visible, setVisible] = useState(false)
  return <>
    <Toast trigger={show => <Button onClick={() => {
      setVisible(false)
      show()
    }}>Cerca Luna</Button>} action={{ label: 'Mostra', onClick: () => setVisible(true) }}>
      Ricetta trovata
    </Toast>
    {visible && <span>Bergamotto e salvia</span>}
  </>
}
