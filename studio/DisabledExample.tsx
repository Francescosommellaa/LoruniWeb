import type { ComponentType } from 'react'
import { Cursor } from '../src/components/cursor/Cursor'
import { useSurface } from './theme'
import './disabled-comparison.css'

export type ExampleProps = { surface: 'light' | 'dark', disabled: boolean }

export function DisabledExample({ sample: Sample }: { sample: ComponentType<ExampleProps> }) {
  const surface = useSurface()
  return <>
    <h2>Disabilitato</h2>
    <Cursor enabled className="disabled-comparison">
      <div className="disabled-pair" data-surface={surface}>
        <div data-example="disabled">
          <Sample surface={surface} disabled />
        </div>
      </div>
    </Cursor>
  </>
}
