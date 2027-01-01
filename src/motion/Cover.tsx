import { useId } from 'react'
import { Brand } from '../components/Brand'
import './covers.css'

function Corners() {
  const light = useId()
  // All arcs share the same centre. The light travels on the exact stroke it reveals.
  return (
    <svg viewBox="0 0 100 50" preserveAspectRatio="xMidYMin slice" fill="none">
      <defs>
        <linearGradient id={light} x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="var(--accent)" />
          <stop offset=".45" stopColor="var(--colori-base-vermilion-100)" />
          <stop offset="1" stopColor="var(--accent)" />
        </linearGradient>
      </defs>
      {[22, 16, 10].map(radius => {
        const d = `M${49 - radius} 52 V33.5 A${radius} ${radius} 0 0 1 49 ${33.5 - radius} H102`
        return (
          <g key={radius}>
            <path d={d} pathLength="1" className="glow" stroke={'url(#' + light + ')'} />
            <path d={d} pathLength="1" className="stroke" />
          </g>
        )
      })}
    </svg>
  )
}

function Artwork({ id }: { id: string }) {
  switch (id) {
    case 'marchio': return <Brand variant="wordmark" tone="paper" decorative />
    case 'tipografia': return <div className="letters"><span>Aa</span><em>Aa</em></div>
    case 'raggi': return <Corners />
    case 'materiali': return <><i data-surface="light" className="material-base" /><i data-surface="light" className="material-menu" /></>
    default: return <><i /><i /><i /><i /><i /></>
  }
}

export function Cover({ id }: { id: string }) {
  return (
    <div className={'cover ' + id} aria-hidden="true">
      {id === 'movimento' ? <div className="trail" /> :
        id === 'gradienti' ? <div className="halo"><div className="art" /></div> :
        <div className="art"><Artwork id={id} /></div>}
    </div>
  )
}
