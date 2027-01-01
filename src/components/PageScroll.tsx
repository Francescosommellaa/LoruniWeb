import { usePageScroll } from '../motion/usePageScroll'
import { BackToTop } from './BackToTop'
import './PageScroll.css'

export function PageScroll({ home = false, background, route }: {
  home?: boolean
  background?: 'light' | 'dark'
  route?: string
}) {
  const { end, atBottom, returnToTop } = usePageScroll(home, route)

  return (
    <div className="page-end" ref={end}>
      {home
        ? <BackToTop className="bar-top" href="#inizio" background="dark" atBottom={atBottom} />
        : <BackToTop background={background} onReturn={returnToTop} atBottom={atBottom} />}
    </div>
  )
}
