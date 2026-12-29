import type { ReactNode } from 'react'
import { Cursor } from '../src/components/cursor/Cursor'
import './disabled-comparison.css'

type Example = { surface: 'light' | 'dark', disabled: boolean }

export function DisabledComparison({ children }: { children: (props: Example) => ReactNode }) {
  return <>
    <h2>Disponibile e Disabled</h2>
    <Cursor enabled className="disabled-comparison">
      {(['light', 'dark'] as const).map(surface => {
        const theme = surface === 'light' ? 'Chiaro' : 'Scuro'
        return <div key={surface} className="disabled-pair" data-surface={surface}>
          {[false, true].map(disabled => {
            const title = theme + (disabled ? ' · Disabled' : ' · Disponibile')
            return <div key={title} role="group" aria-label={title}>
              <h3>{title}</h3>
              <div data-example={disabled ? 'disabled' : 'available'}
                className={surface === 'dark' ? 'dark-controls' : undefined}>
                {children({ surface, disabled })}
              </div>
            </div>
          })}
        </div>
      })}
    </Cursor>
  </>
}
