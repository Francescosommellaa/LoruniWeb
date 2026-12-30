import { useState } from 'react'
import { StudioSurface } from '../theme'
import { Esempio as Anteprima } from './Anteprima'

export function Preview() {
  const [count, setCount] = useState(0)
  return <>
    <StudioSurface.Consumer>{surface =>
      <Anteprima surface={surface} onDismiss={() => setCount(n => n + 1)} />}
    </StudioSurface.Consumer>
    <output className="sr-only">onDismiss · {count}</output>
  </>
}
