import type { ComponentPage } from './component-guide'
import { GuideLayout } from './GuideLayout'
import { PageDirections } from './navigation-link/PageDirections'
import { ComponentExample } from './ComponentExample'

type Props = {
  current: ComponentPage
  catalog: ComponentPage[]
  prepare: (id: string) => { onFocus: () => void, onMouseEnter: () => void }
}

function Guide({ current }: { current: ComponentPage }) {
  const { description, examples, comparison, practices: rules } = current.guide
  const path = current.href.slice(1)
  return (
    <article className={'components guide-layout component-documentation ' + path.split('/').at(-1) + '-guide'}>
      <GuideLayout path={path} title={current.title} description={description} rules={rules} comparison={comparison}>
        {examples.map(({ id, title, description, code, demo }) => (
          <ComponentExample key={id} id={path + '/' + id} title={title} description={description} code={code}>
            {demo}
          </ComponentExample>
        ))}
      </GuideLayout>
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
