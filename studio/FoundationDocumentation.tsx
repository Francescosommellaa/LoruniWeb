import type { ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import type { Practice } from './component-guide'
import { Code } from './Code'
import { GuideLayout } from './GuideLayout'
import './foundation-documentation.css'

type FoundationSection = {
  id: string
  title: string
  description?: string
  sample: ReactNode
  css?: string
}

export type FoundationGuide = {
  description: string
  sections: [FoundationSection, ...FoundationSection[]]
  practices: [Practice, ...Practice[]]
}

type Props = { path: string, title: string, guide: FoundationGuide }

export function FoundationDocumentation({ path, title, guide }: Props) {
  return (
    <GuideLayout path={path} title={title} description={guide.description} rules={guide.practices}>
      {guide.sections.map(section => {
        const id = path + '/' + section.id
        return (
          <section key={id} aria-labelledby={id}>
            <div className="example-heading"><h2 id={id} tabIndex={-1}>{section.title}</h2></div>
            {section.description && <p>{section.description}</p>}
            <div className="example-frame">
              {section.sample}
              {section.css && (
                <details>
                  <summary aria-describedby={id}>Variabili CSS<ChevronDown className="floating-chevron" aria-hidden="true" /></summary>
                  <Code language="css" title={section.title} code={section.css} />
                </details>
              )}
            </div>
          </section>
        )
      })}
    </GuideLayout>
  )
}
