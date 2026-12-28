import './Scia.css'

/** Decorate the text only. The parent link or button owns the interaction. */
export function Scia({ children, underlined, className = '' }: {
  children: string
  underlined?: boolean
  className?: string
}) {
  return <span className={className ? 'scia ' + className : 'scia'} data-underlined={underlined || undefined}>{children}</span>
}
