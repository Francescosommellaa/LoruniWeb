import { practices, type ComponentPage, type Practice } from './component-guide'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { NavigationLink } from '../src/components/NavigationLink'
import { ComponentExample } from './ComponentExample'
import { ComponentsLink } from './ComponentsLink'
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
      <div className="documentation-title">
        <h1 id="titolo">{current.title}</h1>
        <ComponentsLink />
      </div>
      <p className="lead">{description}</p>
      {examples.map(({ id, title, description, code, demo }) => (
        <ComponentExample key={id} id={sectionId(id)} title={title} description={description} code={code}>
          {demo}
        </ComponentExample>
      ))}
      <section className="documentation-practices" aria-labelledby={sectionId(practices.id)}>
        <h2 id={sectionId(practices.id)} tabIndex={-1}>{practices.title}</h2>
        <Rules items={rules} />
        {comparison && <>
          <h3>{comparison.title}</h3>
          <Rules items={comparison.items} />
        </>}
      </section>
    </article>
  )
}

export function ComponentDocumentation({ current, catalog, prepare }: Props) {
  return (
    <>
      <Guide current={current} />
      <ComponentNavigation current={current} catalog={catalog} prepare={prepare} />
    </>
  )
}

function ComponentNavigation({ current, catalog, prepare }: Props) {
  const index = catalog.indexOf(current)
  const previous = catalog[index - 1]
  const next = catalog[index + 1]
  return (
    <nav className="component-pages" aria-label="Sfoglia i componenti">
      {previous && (
        <div>
          <small id="previous-component">Precedente</small>
          <NavigationLink rel="prev" surface="ghost" aria-describedby="previous-component" href={previous.href} icon={ArrowLeft} iconPosition="start"
            {...(previous.warm && prepare(previous.warm))}>{previous.title}</NavigationLink>
        </div>
      )}
      {next && (
        <div>
          <small id="next-component">Successivo</small>
          <NavigationLink rel="next" surface="ghost" aria-describedby="next-component" href={next.href} icon={ArrowRight}
            {...(next.warm && prepare(next.warm))}>{next.title}</NavigationLink>
        </div>
      )}
    </nav>
  )
}
