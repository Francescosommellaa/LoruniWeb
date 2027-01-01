import type { ReactNode, Ref } from 'react'

export function Reveal({ expanded, children, ...props }: {
  id: string, expanded: boolean, children: ReactNode, ref?: Ref<HTMLDivElement>,
  'aria-labelledby'?: string, 'aria-label'?: string
}) {
  return <div {...props} role="group" aria-hidden={!expanded} inert={!expanded} className="collapse-panel motion-reveal">
    <div className="collapse-track motion-track">
      <div className="collapse-content">{children}</div>
    </div>
  </div>
}
