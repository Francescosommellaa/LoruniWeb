import { Children, type ReactNode } from 'react'
import { Separatore } from '../src/components/Separatore'
import { practices, type ComponentGuide, type Practice } from './component-guide'
import './component-documentation.css'

type Props = {
  path: string
  title: string
  description: string
  children: ReactNode
  rules: ComponentGuide['practices']
  comparison?: ComponentGuide['comparison']
}

function Rules({ items }: { items: Practice[] }) {
  return (
    <dl>
      {items.map(({ label, text }) => <div key={label}><dt>{label}</dt><dd>{text}</dd></div>)}
    </dl>
  )
}

export function GuideLayout({ path, title, description, children, rules, comparison }: Props) {
  const id = path + '/' + practices.id
  return (
    <>
      <h1 id="titolo">{title}</h1>
      <p className="lead">{description}</p>
      {Children.map(children, section => <><Separatore />{section}</>)}
      <Separatore />
      <section className="documentation-practices" aria-labelledby={id}>
        <h2 id={id} tabIndex={-1}>{practices.title}</h2>
        <Rules items={rules} />
        {comparison && <>
          <h3>{comparison.title}</h3>
          <Rules items={comparison.items} />
        </>}
      </section>
      <Separatore />
    </>
  )
}
