import { useState } from 'react'
import { Esempio as Chiusura } from './Chiusura'

export function DismissDemo() {
  const [count, setCount] = useState(0)
  return <>
    <Chiusura onDismiss={() => setCount(n => n + 1)} />
    <output className="sr-only">onDismiss · {count}</output>
  </>
}
