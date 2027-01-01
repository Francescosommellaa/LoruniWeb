import type { Ref } from 'react'
import { buttonLiquid } from './button-liquid'

export function Wave({ ref }: { ref?: Ref<HTMLSpanElement> }) {
  return <span className="button-wave" ref={ref} aria-hidden="true">
    <canvas width="1" height="1" ref={buttonLiquid} />
  </span>
}
