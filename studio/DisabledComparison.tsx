import { useSurface } from './theme'
import type { ReactNode } from 'react'
import { Cursor } from '../src/components/cursor/Cursor'
import './disabled-comparison.css'

type Example = { surface: 'light' | 'dark', disabled: boolean }

export function DisabledComparison({ children, heading = true }: { children: (props: Example) => ReactNode, heading?: boolean }) {
  const surface = useSurface()
  const theme = surface === 'light' ? 'Chiaro' : 'Scuro'
  return <>
    {heading && <h2>Disponibile e Disabled</h2>}
    <Cursor enabled className="disabled-comparison">
      <div className="disabled-pair" data-surface={surface}>
        {[false, true].map(disabled => {
          const title = theme + (disabled ? ' · Disabled' : ' · Disponibile')
          return <div key={String(disabled)} role="group" aria-label={title}>
            <h3>{title}</h3>
            <div data-example={disabled ? 'disabled' : 'available'}>
              {children({ surface, disabled })}
            </div>
          </div>
        })}
      </div>
    </Cursor>
  </>
}
