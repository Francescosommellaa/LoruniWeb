import assert from 'node:assert/strict'
import { globSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { createElement as element } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const read = file => readFileSync(file, 'utf8')

test('le tre implementazioni dipendono solo da primitive comuni', () => {
  for (const name of ['Button', 'Link', 'NavigationLink']) {
    const source = read('src/components/' + name + '.tsx')
    assert.doesNotMatch(source, /from ['"].*\/(Button|Link|NavigationLink)['"]/)
    for (const [other, token] of Object.entries({ Button: 'loruni-button', Link: 'loruni-link', NavigationLink: 'navigation-link' })) {
      if (name !== other) assert.ok(!source.includes(token), name + ' usa ' + token)
    }
  }
})

test('anche passando props a runtime si rifiutano stati estranei e destinazioni non valide', async t => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
  t.after(() => vite.close())
  for (const name of ['Button', 'Link', 'NavigationLink']) {
    const component = (await vite.ssrLoadModule('/src/components/' + name + '.tsx'))[name]
    await t.test(name, () => {
      const button = name === 'Button'
      const render = props => renderToStaticMarkup(element(component, { ...(!button && { href: '#ok' }), ...props }, 'Prova'))
      assert.match(render({}), button ? /^<button / : /^<a /)
      const forbidden = [{ role: 'switch' }, { dangerouslySetInnerHTML: { __html: 'x' } }, { 'data-visited': true }]
      if (button) {
        forbidden.push({ href: '/' }, { variant: 'link' }, { 'data-current': true }, { 'aria-current': 'page' }, { visited: true },
          { icon: element('svg'), suffixIcon: element('svg') }, { iconPosition: 'only', prefixIcon: element('svg') })
        const html = render({ rounded: true, prefixIcon: element('svg'), suffixIcon: element('svg') })
        assert.match(html, /data-rounded="true"/)
        assert.match(html, /button-glyph.*<svg.*button-label.*Prova.*button-glyph.*<svg/)
        assert.doesNotMatch(html, /prefixIcon|suffixIcon|showLabelWhileLoading/i)
        assert.throws(() => renderToStaticMarkup(element(component, { prefixIcon: element('svg') })))
        assert.throws(() => renderToStaticMarkup(element(component, { icon: element('svg'), iconPosition: 'only',
          'aria-label': 'Prova', showLabelWhileLoading: true })))
      }
      else {
        for (const href of [undefined, 1, '', '  ', ' # ', 'java\nscript:void(0)', 'data:text/plain,x', 'https://', 'http://[', 'https:', 'mailto:', 'tel: ']) {
          assert.throws(() => render({ href }), String(href))
        }
        assert.equal(render({ disabled: false }), render({}))
        const off = render({ disabled: true, target: '_blank', rel: 'opener', download: true, ping: '/log',
          tabIndex: 0, autoFocus: true, draggable: true, accessKey: 's', contentEditable: true,
          'aria-label': 'Destinazione', 'aria-describedby': 'nota', 'data-sample': 'hover',
          ...(name === 'NavigationLink' && { 'aria-current': 'page', surface: 'primary' }) })
        for (const attr of ['role="link"', 'aria-disabled="true"', 'aria-label="Destinazione"', 'aria-describedby="nota"']) {
          assert.ok(off.includes(attr), attr)
        }
        assert.doesNotMatch(off, / (href|disabled|target|rel|download|ping|tabindex|autofocus|draggable|accesskey|contenteditable|aria-current|data-sample)=|nuova scheda|canvas/i)
        assert.throws(() => render({ disabled: true, href: '#' }))
        forbidden.push({ rounded: true }, { prefixIcon: element('svg') }, { suffixIcon: element('svg') },
          { showLabelWhileLoading: true }, { disabled: 'false' }, { loading: true }, { confirmed: true }, { 'aria-pressed': false },
          { 'aria-disabled': true }, { 'aria-busy': true }, { onClick() {} }, { onMouseDown() {} }, { onKeyDown() {} }, { onPointerUpCapture() {} })
        const blank = render({ target: '_blank', rel: 'opener nofollow' })
        assert.match(blank, /rel="nofollow noopener"/)
        assert.match(blank, /nuova scheda/)
        if (name === 'Link') forbidden.push({ 'aria-current': 'page' }, { surface: 'ghost' })
        else forbidden.push({ 'data-sample': 'visited' }, { visited: true }, { surface: 'outline' }, { 'data-current': true }, { className: 'extra loruni-link' }, { 'aria-current': 'step' })
      }
      for (const props of forbidden) assert.throws(() => render(props), Object.keys(props)[0])
    })
  }
})

test('Combobox non può essere annidato in un comando o collegamento', async () => {
  const { audit } = await import('./control-audit.mjs')
  for (const source of ['<Button><Combobox/></Button>', '<Link href="/"><Combobox/></Link>']) {
    assert.ok(audit({ 'view.tsx': source }).length, source)
  }
})

test('Scia semplice in CursorPreviews solo per Video in una nuova scheda', async () => {
  const { audit } = await import('./control-audit.mjs')
  const check = (href, target = '') => audit({
    'studio/CursorPreviews.tsx': `<NavigationLink scia="plain" href="${href}" ${target}>Video</NavigationLink>`,
  })
  const blank = 'target="_blank"'
  for (const [href, target] of [['#aurora', blank], ['#componenti/link', blank],
    ['#componenti/video', ''], ['#componenti/video', 'target="_self"']]) {
    assert.ok(check(href, target).some(message => message.endsWith('Scia fuori deroga')), href + ' ' + target)
  }
  assert.deepEqual(check('#componenti/video', blank), [])
})

test('analisi oltre il singolo tag JSX', async () => {
  const { audit } = await import('./control-audit.mjs')
  const check = source => audit({ 'view.tsx': source })
  for (const source of [
    'import { Button as B } from "./Button"; const A = B; <A href="/" />',
    'const v = ok ? "ghost" : "link"; <Button variant={v}/>',
    'const props = { role: "menuitem" }; <Link href="/" {...props}/>',
    'const key = "aria-current"; <Button {...{[key]: "page"}}/>',
    'const go = () => window.location.assign("/"); function run(){go()} <Button onClick={run}/>',
    'const openPage = window.open; <button onClick={() => openPage("/")}/>',
    'const props = () => ({onClick: save}); <NavigationLink href="/" {...props()}/>',
    'const url = "#"; <Link href={url}>Go</Link>',
    '<a href="/x" disabled/>', '<Link href="/x" aria-disabled/>', '<NavigationLink href="/x" disabled="false"/>',
    '<a href="/x" onClick={e => e.preventDefault()}/>',
    '<Link href="/" onPointerDown={save}/>', '<NavigationLink href="/" aria-busy/>',
    '<NavigationLink href="/" data-sample="visited"/>', '<Button aria-current="true"/>',
    'const N = UI.NavigationLink; <N href="/" visited/>',
    'function Icon(){return <><input/></>} <Button icon={<Icon/>}/>',
    'const Icon = () => <span role="switch"/>; <Link href="/" icon={Icon}/>',
    'const nested = <><a href="/"/></>; const x = {children:nested}; <Button {...x}/>',
    'const Wrap = () => <Button/>; <Link href="/"><Wrap/></Link>',
    '<NavigationLink href="/"><span onClick={save}/></NavigationLink>',
    '<Button><span><textarea/></span></Button>', '<button><span role="menuitem"/></button>',
    'const Inner = ({children}) => <Button>{children}</Button>; <Inner><a href="/"/></Inner>',
    'const props = {title:"Note"}; <Link {...props}/>',
    'const dest = "https:"; <a href={dest}/>',
    'const go = () => { document.location.href = "/x" }; <Button onMouseDown={go}/>',
    'const url = "java" + "script:void(0)"; <NavigationLink href={url}/>',
    'const Jump = ({ children }) => <a href="/">{children}</a>; <Jump><button/></Jump>',
    'const x = {bad: <button/>}; <Link href="/" icon={x.bad}/>',
    'const nested = () => <button/>; <Link href="/">{nested()}</Link>',
    '<NavigationLink href="/" scia="plain">Go</NavigationLink>',
    '<NavigationLink matchLocation href="/">CTA</NavigationLink>',
    'const slot = <button/>; const Icon = () => <span>{slot}</span>; <Link href="/" icon={Icon}/>',
    'const jump = () => location.assign("/"); const api = {jump}; <Button onClick={api.jump}/>',
    'const obj = {name:"Link"}; const Destination = Link; <Destination href="/" onClick={save}/>',
    'const go = () => location.replace("/"); <Button onClick={() => setTimeout(go, 0)}/>',
    'const dest = undefined; <Link href={dest}/>',
    'const props = {href: ""}; <NavigationLink {...props}/>',
    'const link = {href:"/"}; <Button {...link}/>',
    'const b = {as:"a"}; <Button {...b}/>',
    '<ButtonAnchor/>', '<button role="tab"/>', '<a href="data:text/html,x"/>',
  ]) assert.ok(check(source).length, source)
  assert.ok(audit({
    'icon.tsx': 'export const Glyph = () => <button/>',
    'view.tsx': 'import {Glyph as Mark} from "./icon"; <NavigationLink href="/" icon={Mark}/>',
  }).length)
  assert.deepEqual(audit({
    'NavigationLink.tsx': 'export function NavigationLink(props) { return <a {...props}/> }',
    'view.tsx': 'import {NavigationLink as Item} from "./NavigationLink"; <nav><Item matchLocation href="/note">Note</Item></nav>',
  }), [])
  assert.deepEqual(check('const Icon = () => <svg/>; <><Link href="/a" icon={Icon}/><Button onClick={() => history.back()}/><label><input/></label></>'), [])
  const files = globSync(['src/**/*.{ts,tsx}', 'studio/**/*.{ts,tsx}'], { exclude: ['**/node_modules/**'] })
  assert.ok(files.some(file => file.endsWith('Home.tsx')))
  assert.deepEqual(audit(Object.fromEntries(files.map(file => [file.replaceAll('\\', '/'), read(file)]))), [])
})

test('il colore di visita resta confinato ai riferimenti di contenuto', () => {
  const selector = ':is(.loruni-link, .legal-body a):is(:visited, [data-sample="visited"])'
  const allowed = (file, css) => {
    const clean = css.replace(/\/\*[\s\S]*?\*\//g, '')
    return !/:visited|data-visited/i.test(file === 'src/components/Link.css'
      ? clean.replace(selector, '') : clean)
  }
  assert.ok(read('src/components/Link.css').includes(selector))
  for (const css of ['.navigation-link:visited {}', 'a:visited {}', '.scia-anchor[data-visited] {}']) {
    assert.equal(allowed('src/components/Link.css', css), false)
  }
  for (const file of globSync(['src/**/*.css', 'studio/**/*.css'], { exclude: ['**/node_modules/**'] })) {
    assert.ok(allowed(file.replaceAll('\\', '/'), read(file)), file)
  }
})

test('NestedSelect non può essere annidato in un comando o collegamento', async () => {
  const { audit } = await import('./control-audit.mjs')
  for (const source of ['<Button><NestedSelect/></Button>', '<Link href="/"><NestedSelect/></Link>']) {
    assert.ok(audit({ 'view.tsx': source }).length, source)
  }
})

test('MultiSelect non può essere annidato in un comando o collegamento', async () => {
  const { audit } = await import('./control-audit.mjs')
  for (const source of ['<Button><MultiSelect/></Button>', '<Link href="/"><MultiSelect/></Link>']) {
    assert.ok(audit({ 'view.tsx': source }).length, source)
  }
})

test('MultiSelect deduplica le chiavi tra gruppi e conserva i valori fuori pagina nel modulo', async t => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
  t.after(() => vite.close())
  const { MultiSelect } = await vite.ssrLoadModule('/src/components/MultiSelect.tsx')
  const item = { value: 'a', label: 'Ananas' }
  for (const prop of ['value', 'defaultValue']) {
    const html = renderToStaticMarkup(element(MultiSelect, {
      label: 'Frutta', name: 'frutta', [prop]: ['a', 'b', 'a', ''],
      options: [item, { label: 'Altre', options: [item, { value: 'c', label: 'Ciliegia' }] }],
      maxSelected: 2, open: true,
    }))
    assert.equal(html.match(/role="option"/g)?.length, 2)
    assert.equal(html.match(/<option /g)?.length, 2)
    assert.match(html, /<option value="a" selected="">Ananas<\/option>/)
    assert.match(html, /<option value="b" selected="">b<\/option>/)
    assert.match(html, /aria-label="Ciliegia" aria-disabled="true"/)
  }
})

test('Checkbox conserva il campo nativo, le associazioni e il confine dei comandi', async t => {
  const { audit } = await import('./control-audit.mjs')
  for (const source of ['<Button><Checkbox/></Button>', '<Link href="/"><Checkbox/></Link>']) {
    assert.ok(audit({ 'view.tsx': source }).length, source)
  }
  const vite = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
  t.after(() => vite.close())
  const { Checkbox } = await vite.ssrLoadModule('/src/components/Checkbox.tsx')
  const html = renderToStaticMarkup(element(Checkbox, {
    id: 'ice', label: 'Ghiaccio', description: 'A cubetti', 'aria-describedby': 'extra',
    name: 'ice', value: 'yes', form: 'drink', defaultChecked: true, disabled: true, required: true,
    invalid: true, errorMessage: 'Scelta non disponibile.',
  }))
  const input = html.match(/<input [^>]+>/)[0]
  for (const attr of ['type="checkbox"', 'name="ice"', 'value="yes"', 'form="drink"', 'checked=""',
    'disabled=""', 'required=""', 'aria-invalid="true"', 'aria-describedby="extra ice-hint ice-status"']) {
    assert.ok(input.includes(attr), attr)
  }
  assert.match(html, /<label [^>]*for="ice"/)
  assert.match(html, /Scelta non disponibile\./)
})

test('RadioGroup associa nome, descrizioni e valore nativo senza controlli annidati', async t => {
  const { audit } = await import('./control-audit.mjs')
  for (const source of ['<Button><RadioGroup/></Button>', '<Link href="/"><RadioButton/></Link>']) {
    assert.ok(audit({ 'view.tsx': source }).length, source)
  }
  const vite = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
  t.after(() => vite.close())
  const { RadioGroup, RadioButton } = await vite.ssrLoadModule('/src/components/RadioButton.tsx')
  for (const prop of ['value', 'defaultValue']) {
    const html = renderToStaticMarkup(element(RadioGroup, {
      label: 'Formato', id: 'group', name: 'formato', form: 'drink', [prop]: 'short',
      description: 'Scegli una misura', 'aria-describedby': 'extra', required: true,
    }, element(RadioButton, { id: 'short', label: 'Corto', value: 'short', description: 'Piccolo' }),
    element(RadioButton, { label: 'Lungo', value: 'long', disabled: true })))
    assert.match(html, /aria-describedby="extra group-hint"/)
    assert.match(html, /<label [^>]*for="short"/)
    const inputs = html.match(/<input [^>]+>/g)
    assert.equal(inputs.length, 2)
    for (const input of inputs) {
      for (const attr of ['type="radio"', 'name="formato"', 'form="drink"']) assert.ok(input.includes(attr), attr)
      assert.doesNotMatch(input, /aria-checked|aria-busy|indeterminate/)
    }
    assert.match(inputs[0], /checked=""/)
    assert.match(inputs[0], /value="short"/)
    assert.match(inputs[0], /required=""/)
    assert.match(inputs[0], /short-hint/)
    assert.doesNotMatch(inputs[1], /checked=""/)
    assert.match(inputs[1], /disabled=""/)
  }
})

test('Switch mantiene semantica, etichetta e modulo nativi e non si annida nei comandi', async t => {
  const { audit } = await import('./control-audit.mjs')
  for (const source of ['<Button><Switch/></Button>', '<Link href="/"><Switch/></Link>']) {
    assert.ok(audit({ 'view.tsx': source }).length, source)
  }
  const vite = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
  t.after(() => vite.close())
  const { Switch } = await vite.ssrLoadModule('/src/components/Switch.tsx')
  for (const prop of ['checked', 'defaultChecked']) {
    const html = renderToStaticMarkup(element(Switch, {
      id: 'suoni', label: 'Suoni', description: 'Avvisi sonori', 'aria-describedby': 'extra',
      name: 'suoni', value: 'si', form: 'preferenze', [prop]: true, disabled: true, required: true,
    }))
    const input = html.match(/<input [^>]+>/)[0]
    for (const attr of ['type="checkbox"', 'role="switch"', 'form="preferenze"', 'name="suoni"', 'value="si"',
      'checked=""', 'disabled=""', 'required=""', 'aria-describedby="extra suoni-hint"']) assert.ok(input.includes(attr), attr)
    assert.doesNotMatch(input, /aria-checked|aria-busy|indeterminate|aria-invalid/)
    assert.match(html, /<label [^>]*for="suoni"/)
  }
})

test('Slider espone un solo range numerico con unità accessibile e non si annida nei comandi', async t => {
  const { audit } = await import('./control-audit.mjs')
  for (const source of ['<Button><Slider/></Button>', '<Link href="/"><Slider/></Link>']) {
    assert.ok(audit({ 'view.tsx': source }).length, source)
  }
  const vite = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
  t.after(() => vite.close())
  const { Slider } = await vite.ssrLoadModule('/src/components/Slider.tsx')
  const html = renderToStaticMarkup(element(Slider, {
    id: 'volume', label: 'Volume', description: 'Regola', 'aria-describedby': 'extra',
    name: 'db', min: -10, max: 10, defaultValue: -2.5, step: 0.1, form: 'audio',
    showValue: false, formatValue: n => n + ' dB', marks: [-12, 0, 0, 20],
  }))
  const inputs = html.match(/<input [^>]+>/g)
  assert.equal(inputs.length, 1)
  for (const attr of ['type="range"', 'form="audio"', 'name="db"', 'value="-2.5"', 'min="-10"', 'max="10"',
    'step="0.1"', 'aria-describedby="extra volume-hint"', 'aria-valuetext="-2.5 dB"']) assert.ok(inputs[0].includes(attr), attr)
  assert.match(html, /<label [^>]*for="volume"/)
  assert.equal(html.match(/class="slider-mark"/g).length, 1)
  assert.doesNotMatch(html, /slider-value|aria-busy|indeterminate/)
})

test('RangeSlider rende due estremi ordinati, nominati e collegati allo stesso modulo', async t => {
  const { audit } = await import('./control-audit.mjs')
  assert.ok(audit({ 'view.tsx': '<Button><RangeSlider/></Button>' }).length)
  const vite = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
  t.after(() => vite.close())
  const { RangeSlider } = await vite.ssrLoadModule('/src/components/RangeSlider.tsx')
  const html = renderToStaticMarkup(element(RangeSlider, {
    label: 'Prezzo', id: 'prezzo', name: 'euro', form: 'menu', description: 'Scegli',
    defaultValue: [12, -1], min: 0, max: 10, step: 0.5, 'aria-describedby': 'extra',
    showValue: false, disabled: true, formatValue: n => n + ' €',
  }))
  const inputs = html.match(/<input [^>]+>/g)
  assert.equal(inputs.length, 2)
  for (const [i, value] of [0, 10].entries()) {
    for (const attr of ['type="range"', 'form="menu"', 'name="euro"', 'step="0.5"', 'disabled=""',
      'aria-describedby="extra prezzo-hint"', 'aria-valuetext="' + value + ' €"', 'value="' + value + '"',
      'aria-label="Prezzo, ' + (i ? 'massimo' : 'minimo') + '"']) assert.ok(inputs[i].includes(attr), attr)
  }
  assert.doesNotMatch(html, /slider-value|aria-busy|indeterminate/)
})
