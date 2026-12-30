import type { ComponentType } from 'react'
import { Cursor } from '../src/components/cursor/Cursor'
import { StudioSurface } from './theme'
import './text-input-page.css'
import './select-page.css'
import './disabled-comparison.css'

type Demo = ComponentType<{ surface: 'light' | 'dark' }>

export function fieldExample(Example: Demo, source: string, state?: 'disabled') {
  return {
    demo: <Cursor enabled>
      <StudioSurface.Consumer>{surface => state === 'disabled'
        ? <div className="disabled-comparison">
            <div className="disabled-pair field-disabled" data-surface={surface}>
              <Example surface={surface} />
            </div>
          </div>
        : <div className="example-row field-demo" data-surface={surface}><Example surface={surface} /></div>}
      </StudioSurface.Consumer>
    </Cursor>,
    code: source.replaceAll('../../src/components/', './components/')
      .replace(' data-example="disabled"', '')
      .replace("from '../drink-options'", "from '../studio/drink-options'")
      .replace("from '../FileUpload'", "from '../studio/FileUpload'").trim(),
  }
}
