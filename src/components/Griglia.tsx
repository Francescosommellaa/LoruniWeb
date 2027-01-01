import type { CSSProperties, ReactNode } from 'react'
import './Griglia.css'

type Responsive<T> = T | readonly [T, T, T]
type Position = string | number

export type GrigliaProps = {
  columns: Responsive<number>
  rows: Responsive<number>
  children?: ReactNode
  surface?: 'light' | 'dark'
  hideRowGuides?: boolean
  hideColumnGuides?: boolean
  cross?: boolean
  dashed?: boolean
  className?: string
}

export type CellaProps = {
  style?: CSSProperties
  column?: Responsive<Position>
  row?: Responsive<Position>
  solid?: boolean
  className?: string
  children?: ReactNode
}

function tracks(name: string, value: Responsive<Position>) {
  const [small, medium, large] = typeof value === 'object' ? value : [value, value, value]
  return { [name]: small, [name + '-md']: medium, [name + '-lg']: large }
}

export function Griglia({
  columns, rows, children, surface = 'light', hideRowGuides, hideColumnGuides,
  cross, dashed, className = '',
}: GrigliaProps) {
  const style = { ...tracks('--griglia-cols', columns), ...tracks('--griglia-rows', rows) }
  return (
    <div className={('loruni-griglia ' + className).trim()} style={style as CSSProperties}
      data-surface={surface} data-dashed={dashed || undefined}>
      <div className="griglia-linee" aria-hidden="true"
        data-hide-rows={hideRowGuides || undefined} data-hide-columns={hideColumnGuides || undefined} />
      {children}
      {cross && <div className="griglia-croci" aria-hidden="true"><span /><span /><span /><span /></div>}
    </div>
  )
}

export function Cella({ column = 'auto', row = 'auto', solid, className = '', style, children }: CellaProps) {
  const placement = { ...tracks('--cella-col', column), ...tracks('--cella-row', row) }
  return (
    <div className={('griglia-cella motion-surface ' + className).trim()} style={{ ...placement, ...style }}
      data-solid={solid || undefined}>
      {children}
    </div>
  )
}

export function PaginaGriglia({ children }: { children: ReactNode }) {
  return <div className="griglia-pagina">{children}</div>
}
