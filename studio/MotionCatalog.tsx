import { Collapse, CollapseItem } from '../src/components/Collapse'
import { Code } from './Code'
import { recipe, shared } from './motion/recipes'
import { useState } from 'react'
import { Button } from '../src/components/Button'
import { Link } from '../src/components/Link'
import { ComponentExample } from './ComponentExample'
import type { ComponentPage } from './component-guide'
import { demoActions } from './demo-actions'
import { families, type Family } from './motion/gestures'

function Reuse({ path, title }: { path: string, title: string }) {
  const { description, code } = recipe(path)
  return <>
    <p>{description}</p>
    <Code title={title} code={code} />
  </>
}

function MotionFamily({ family, catalog }: { family: Family, catalog: ComponentPage[] }) {
  const [selected, select] = useState(0)
  // Highlight only after the first request. Keep the content during a closing transition.
  const [requested, requestCode] = useState(false)
  const [label, path, instruction] = family.gestures[selected]
  const [slug, id] = path.split('/')
  const page = catalog.find(entry => entry.href === '#componenti/' + slug)
  const example = page?.guide.examples.find(entry => entry.id === id)
  if (!page || !example) throw Error('Esempio di Movimento mancante · ' + path)

  const choices = <div role="group" aria-label={family.title} className="motion-choices">
    {family.gestures.map(([label, key], index) =>
      <Button key={key} size="small" variant={selected === index ? 'secondary' : 'ghost'}
        aria-pressed={selected === index} onClick={() => select(index)}>{label}</Button>)}
  </div>

  return <div className={'motion-family component-documentation ' + slug + '-guide'}>
    <ComponentExample id={'componenti/' + path} title={family.title} actions={choices} code={example.code}
      description={<>{instruction} <Link inline href={'#componenti/' + path}>{page.title + ' · ' + example.title}</Link></>}>
      <div key={path} className="motion-live" {...demoActions}>{example.demo}</div>
    </ComponentExample>
    <div className="motion-reuse" data-example={'componenti/' + path}>
      <Collapse size="small" onValueChange={() => requestCode(true)}>
        <CollapseItem value="reuse" title="Riusa il movimento" aria-describedby={'componenti/' + path}>
          {requested && <Reuse path={path} title={'Riuso · ' + label} />}
        </CollapseItem>
      </Collapse>
    </div>
  </div>
}

export function MotionCatalog({ catalog }: { catalog: ComponentPage[] }) {
  return <>
    {families.map(family => <MotionFamily key={family.title} family={family} catalog={catalog} />)}
    <section className="motion-shared">
      <h2>Movimenti della pagina</h2>
      <p>Collega i gesti alla pagina o alla superficie che li ospita. Il codice degli esempi parte dalla cartella src.</p>
      <Collapse size="small">
        {Object.keys(shared).map(title => <CollapseItem key={title} value={title} title={title}>
          <Reuse path={title} title={title} />
        </CollapseItem>)}
      </Collapse>
    </section>
  </>
}
