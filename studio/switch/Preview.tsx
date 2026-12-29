import { Cursor } from '../../src/components/cursor/Cursor'
import { useSurface } from '../theme'

type Sample = (props: { surface: 'light' | 'dark' }) => React.ReactNode

type Props = { Example: Sample, state?: 'available' | 'disabled' }

export function Preview({ Example, state }: Props) {
  const surface = useSurface()
  return (
    <Cursor enabled className="switch-preview">
      <div className="switch-stack" data-surface={surface} data-example={state}>
        <Example surface={surface} />
      </div>
    </Cursor>
  )
}
