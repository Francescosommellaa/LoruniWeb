import { Cursor } from '../../src/components/cursor/Cursor'
import { useSurface } from '../theme'

type Sample = (props: { surface: 'light' | 'dark' }) => React.ReactNode

type Props = { Example: Sample, layout?: 'stack' | 'theme', state?: 'available' | 'disabled' }

export function Preview({ Example, layout = 'stack', state }: Props) {
  const surface = useSurface()
  return (
    <Cursor enabled className="switch-preview">
      <div className={'switch-' + layout} data-surface={surface} data-example={state}>
        <Example surface={surface} />
      </div>
    </Cursor>
  )
}
