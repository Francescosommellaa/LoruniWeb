import { useContext } from 'react'
import { ControlHints, type HintControl } from './control-hints'

export function ControlHint({ children }: { children: HintControl }) {
  const render = useContext(ControlHints)
  const label = children.props.title ?? children.props['aria-label']
  return render && label ? render({ trigger: children, children: label }) : children
}
