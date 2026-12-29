import { Cursor } from '../../src/components/cursor/Cursor'
import { useSurface } from '../theme'

type Sample = (props: { surface: 'light' | 'dark' }) => React.ReactNode

export function Preview({ Example, layout = 'stack' }: { Example: Sample, layout?: 'stack' | 'theme' | 'form' }) {
  const surface = useSurface()
  const name = surface === 'light' ? 'Fondo chiaro' : 'Fondo scuro'
  return (
    <Cursor enabled className="switch-preview">
      {layout === 'form'
        ? <section className="switch-stack" aria-label={name}><Example surface={surface} /></section>
        : <div className={'switch-' + layout}><Example surface={surface} /></div>}
    </Cursor>
  )
}
