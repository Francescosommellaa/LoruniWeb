import './Scia.css'

/** Decorate the text only. The parent link owns the interaction. */
export function Scia({ children, underlined }: {
  children: string
  underlined?: boolean
}) {
  return <span className="scia" data-underlined={underlined || undefined}>{children}</span>
}
