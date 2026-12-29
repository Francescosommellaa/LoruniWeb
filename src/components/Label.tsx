import './Label.css'

export type LabelProps = {
  children: string
  htmlFor?: string
}

export function Label({ children, htmlFor }: LabelProps) {
  return htmlFor
    ? <label className="loruni-label type-ui-label-m" htmlFor={htmlFor}>{children}</label>
    : <span className="type-ui-label-m">{children}</span>
}
