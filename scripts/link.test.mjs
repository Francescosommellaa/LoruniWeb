import assert from 'node:assert/strict'
import { globSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { parseSync } from 'vite'

// Include JSX in props (icons), fragments and conditional children, not just direct descendants.
function audit(source, file = 'sample.tsx') {
  const { program, errors } = parseSync(file, source)
  assert.deepEqual(errors, [])
  const violations = []
  function visit(node, parent) {
    if (!node || typeof node !== 'object') return
    if (node.type === 'JSXElement') {
      const { name, attributes, start } = node.openingElement
      const tag = name.name ?? name.property?.name
      const props = new Map(attributes.filter(a => a.name).map(a => [a.name.name, a.value]))
      const value = key => (props.get(key)?.expression ?? props.get(key))?.value
      const report = message => violations.push(file + ':' + source.slice(0, start).split('\n').length + ' ' + message)
      const sharedLink = tag === 'Link' || tag === 'NavigationLink'
      const anchor = tag === 'a' || sharedLink
      const button = tag === 'button' || tag === 'Button'
      const interactive = anchor || button || ['input', 'TextInput', 'Input', 'select', 'textarea', 'summary', 'details', 'label', 'iframe'].includes(tag)
        || ['button', 'link', 'checkbox', 'switch', 'textbox'].includes(value('role'))
        || props.has('tabIndex') || props.has('contentEditable') || props.has('controls')
      if (parent && interactive) report(parent + ' contiene ' + tag)
      if (tag === 'ButtonAnchor' || (button && (props.has('href') || value('variant') === 'link' || value('role') === 'link'))) {
        report('navigazione affidata a Button')
      }
      const handler = props.get('onClick')
      if (button && handler && /(?:\blocation\b|\b(?:navigate|window\.open)\s*\()/.test(source.slice(handler.start, handler.end))) {
        report('navigazione simulata')
      }
      if (anchor && (value('role') === 'button' || props.has('aria-pressed') ||
        (sharedLink && (props.has('onClick') || props.has('onClickCapture'))) || /^(?:\s*#?\s*$|\s*javascript:)/i.test(value('href')) ||
        (!props.has('href') && !attributes.some(a => a.type === 'JSXSpreadAttribute')))) {
        report('collegamento senza destinazione o usato per un comando')
      }
      if (anchor || button || tag === 'summary' || ['link', 'button'].includes(value('role'))) parent = tag
    }
    for (const child of Object.values(node)) visit(child, parent)
  }
  visit(program)
  return violations
}

test('nessun controllo incompatibile o scambio di ruolo nel sito e nello Studio', () => {
  const files = globSync(['src/**/*.tsx', 'studio/**/*.tsx'], { exclude: ['**/node_modules/**'] })
  assert.ok(files.some(file => file.endsWith('Home.tsx')) && files.some(file => file.endsWith('Studio.tsx')))
  assert.deepEqual(files.flatMap(file => audit(readFileSync(file, 'utf8'), file)), [])
})

test('intercetta anche annidamenti indiretti e comandi mascherati', () => {
  for (const example of [
    '<Button><span><Link href="/"/></span></Button>',
    '<Link href="/"><Button/></Link>', '<Link href="/"><Link href="/other"/></Link>',
    '<Link href="/" role="button">Salva</Link>', '<Link href="/" aria-pressed="true"/>', '<a href="/">{ok && <button/>}</a>',
    '<NavigationLink href="/"><Button/></NavigationLink>', '<a href="/"><NavigationLink href="/"/></a>',
    '<NavigationLink href="/" onClick={save}/>', '<NavigationLink/>',
    '<Link href="/" icon={<input/>}/>', '<button><span tabIndex={0}/></button>',
    '<a href="/"><a href="/"/></a>', '<Button variant="link"/>', '<ButtonAnchor href="/"/>',
    '<button onClick={() => location.assign(url)}/>', '<Link href="/" onClick={save}/>',
    '<a href="#" role="button"/>', '<a href="javascript:void(0)"/>', '<Link/>',
  ]) assert.ok(audit(example).length, example)
  assert.deepEqual(audit('<><label><input/></label><Button onClick={save}/><Link href="/"/></>'), [])
})

test('Link conserva le destinazioni native e protegge le nuove schede', async () => {
  const { createElement } = await import('react')
  const { renderToStaticMarkup } = await import('react-dom/server')
  const { createServer } = await import('vite')
  const vite = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
  try {
    const { Link } = await vite.ssrLoadModule('/src/components/Link.tsx')
    const render = props => renderToStaticMarkup(createElement(Link, props, 'Contatti'))
    for (const href of ['https://example.org/', '/note', '#contatti', 'tel:+12025550123', 'mailto:test@example.org']) {
      const html = render({ href })
      assert.ok(html.startsWith('<a ') && html.includes('href="' + href + '"'))
      assert.doesNotMatch(html, /aria-busy|aria-disabled|<button|role="button"/)
    }
    for (const href of ['', '  ', '#', 'javascript:void(0)']) assert.throws(() => render({ href }))
    const blank = render({ href: '/note', target: '_blank', rel: 'opener nofollow' })
    assert.match(blank, /rel="nofollow noopener"/)
    assert.match(blank, /aria-label="Contatti \(nuova scheda\)"/)
  } finally {
    await vite.close()
  }
})
