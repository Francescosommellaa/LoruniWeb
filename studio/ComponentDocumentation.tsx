import { Fragment } from 'react'
import { Separatore } from '../src/components/Separatore'
import { practices, type ComponentPage, type Practice } from './component-guide'
import { PageDirections } from './navigation-link/PageDirections'
import { ComponentExample } from './ComponentExample'
import './component-documentation.css'

type Props = {
  current: ComponentPage
  catalog: ComponentPage[]
  prepare: (id: string) => { onFocus: () => void, onMouseEnter: () => void }
}

function Rules({ items }: { items: Practice[] }) {
  return (
    <dl>
      {items.map(({ label, text }) => <div key={label}><dt>{label}</dt><dd>{text}</dd></div>)}
    </dl>
  )
}

function Guide({ current }: { current: ComponentPage }) {
  if ('page' in current) return <current.page />
  const { description, examples, comparison, practices: rules } = current.guide
  const path = current.href.slice(1)
  const sectionId = (id: string) => path + '/' + id
  return (
    <article className={'components component-documentation ' + path.split('/').at(-1) + '-guide'}>
      <h1 id="titolo">{current.title}</h1>
      <p className="lead">{description}</p>
      {examples.map(({ id, title, description, code, demo }) => (
        <Fragment key={id}>
          <Separatore />
          <ComponentExample id={sectionId(id)} title={title} description={description} code={code}>
            {demo}
          </ComponentExample>
        </Fragment>
      ))}
      <Separatore />
      <section className="documentation-practices" aria-labelledby={sectionId(practices.id)}>
        <h2 id={sectionId(practices.id)} tabIndex={-1}>{practices.title}</h2>
        <Rules items={rules} />
        {comparison && <>
          <h3>{comparison.title}</h3>
          <Rules items={comparison.items} />
        </>}
      </section>
      <Separatore />
    </article>
  )
}

export function ComponentDocumentation({ current, catalog, prepare }: Props) {
  return (
    <>
      <Guide current={current} />
      <PageDirections className="component-pages" label="Sfoglia i componenti"
        current={current.href} catalog={catalog} prepare={prepare} />
    </>
  )
}
