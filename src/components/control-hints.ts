import { createContext, type HTMLAttributes, type ReactElement, type Ref } from 'react'

export type HintControl = ReactElement<HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement> }>
export type ControlHintProps = { trigger: HintControl, children: string }

// Only the Studio supplies a renderer. The site keeps the native markup.
export const ControlHints = createContext<((props: ControlHintProps) => ReactElement) | null>(null)
