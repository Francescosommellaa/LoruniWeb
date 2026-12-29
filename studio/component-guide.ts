import type { ComponentType, ReactNode } from 'react'

type Example = {
  id: string
  title: string
  description?: ReactNode
  demo: ReactNode
  code: string
}

export type Practice = { label: string, text: ReactNode }

export type ComponentGuide = {
  codeDisclosure?: 'collapse'
  description: string
  examples: [Example, ...Example[]]
  practices: [Practice, ...Practice[]]
  comparison?: { title: string, items: Practice[] }
}

export type ComponentPage = { href: string, title: string, warm?: string } &
  ({ guide: ComponentGuide } | { page: ComponentType })

export const practices = { id: 'guida', title: 'Buone pratiche' }

export function guideSections(current: ComponentPage) {
  if (!('guide' in current)) return []
  const { examples, comparison } = current.guide
  const pages = examples.map(({ id, title }) => ({
    title, href: current.href + '/' + id,
  }))
  pages.push({
    title: comparison ? practices.title + ' · ' + comparison.title : practices.title,
    href: current.href + '/' + practices.id,
  })
  return [{ title: current.title, pages }]
}
