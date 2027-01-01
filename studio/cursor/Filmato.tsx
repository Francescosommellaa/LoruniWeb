import { Button } from '../../src/components/Button'
import { Cursor } from '../../src/components/cursor/Cursor'
import { Video } from '../../src/components/Video'

export function Esempio({ src, poster }: { src: string, poster: string }) {
  return <Cursor enabled className="example-row">
    <Video src={src} poster={poster} controls={false} label="Vermilion · Una ciliegia nella coppa rossa, poi il marchio Loruni al tramonto">
      {({ action, playing, toggle }) => (
        <Button size="large" data-cursor-action={playing ? 'pause' : 'play'} onClick={toggle}>{action}</Button>
      )}
    </Video>
  </Cursor>
}
