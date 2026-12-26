import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const source = 'design/design-tokens.tokens.json'
const tokens = JSON.parse(readFileSync(source, 'utf8'))
const action = tokens['colori semantici'].ui.action
const check = process.argv.includes('--check')
const declarations = new Map()
const styles = []
const number = n => {
  assert.ok(Number.isFinite(n), 'Valore numerico mancante o non valido')
  return n
}
const color = value => {
  assert.match(value, /^#[0-9a-f]{8}$/i)
  return value
}
const name = path => path.join('-').replaceAll(' ', '-').replace(/[A-Z]/g, c => '-' + c.toLowerCase())
const variable = path => 'var(--' + name(path) + ')'
function add(path, value) {
  const key = name(path)
  assert.match(key, /^[a-z][a-z0-9-]*$/)
  assert.ok(!declarations.has(key), 'Token duplicato ' + key)
  declarations.set(key, value)
}

// The export may also attach a description to a group.
const entries = group => Object.entries(group).filter(([key]) => key !== 'description')

function visit(group, path = []) {
  if (!group.type) {
    for (const [key, child] of entries(group)) visit(child, [...path, key])
    return
  }
  const { type, value } = group
  switch (type) {
    case 'color': {
      if (!value.startsWith('{')) return add(path, color(value))
      assert.match(value, /^\{colori base\.[a-z.0-9]+\}$/)
      const target = value.slice(1, -1).split('.')
      assert.equal(path[0], 'colori semantici', 'Le primitive devono essere colori diretti')
      assert.equal(target.reduce((obj, k) => obj?.[k], tokens)?.type, 'color', value)
      return add(path, variable(target))
    }
    case 'dimension':
      return add(path, path[1] === 'border' ? number(value) + 'px' : number(value) / 16 + 'rem')
    case 'number':
      return add(path, number(value))
    case 'string':
      assert.match(value, /^(Arimo|Instrument Serif|normal|italic|none)$/)
      return add(path, path.at(-1) === 'fontFamily' ? `'${value}'` : value)
    case 'custom-shadow': {
      const { shadowType, offsetX, offsetY, radius, spread } = value
      assert.equal(shadowType, 'dropShadow')
      return add(path, [...[offsetX, offsetY, radius, spread].map(n => number(n) + 'px'), color(value.color)].join(' '))
    }
    case 'custom-gradient': {
      const { gradientType, rotation, stops } = value
      assert.ok(['linear', 'radial'].includes(gradientType) && stops.length >= 2)
      const args = stops.map(s => `${color(s.color)} ${Number((number(s.position) * 100).toFixed(8))}%`)
      if (gradientType === 'linear') args.unshift(number(rotation) + 'deg')
      return add(path, `${gradientType}-gradient(${args.join(', ')})`)
    }
    case 'custom-fontStyle': {
      const id = path.slice(1)
      const fields = id.reduce((obj, k) => obj[k], tokens.typography)
      assert.deepEqual(Object.fromEntries(entries(fields).map(([k, v]) => [k, v.value])), value, name(path))
      const ref = key => variable(['typography', ...id, key])
      const fallback = id[0] === 'ui' ? 'sans-serif' : 'serif'
      add(path, `${ref('fontStyle')} ${ref('fontWeight')} ${ref('fontStretch')} ${ref('fontSize')}/${ref('lineHeight')} ${ref('fontFamily')}, ${fallback}`)
      styles.push(`.type-${name(id)} {
  font: ${variable(path)};
  letter-spacing: ${ref('letterSpacing')};
  text-decoration: ${ref('textDecoration')};
  text-transform: ${ref('textCase')};
  text-indent: ${ref('paragraphIndent')};
  & > p + p { margin-block-start: ${ref('paragraphSpacing')}; }
}`)
      return
    }
    default:
      throw new Error('Tipo non gestito ' + type)
  }
}

const excluded = Object.hasOwn(action, 'danger')
delete action.danger
visit(tokens)
const css = [...declarations].map(([key, value]) => `  --${key}: ${value};`).join('\n')
const output = `/* Generato da pnpm design:sync */
:root {
${css}
}

${styles.join('\n\n')}
`
function sync(file, contents) {
  if (check) assert.ok(readFileSync(file, 'utf8') === contents, file + ' non aggiornato. Eseguire pnpm design:sync')
  else writeFileSync(file, contents)
}
if (excluded) sync(source, JSON.stringify(tokens, null, 2) + '\n')
sync('public/design-system.css', output)

// HTML e manifest richiedono colori letterali, non custom properties.
const brand = tokens['colori semantici'].brand
function hex(role) {
  const { value } = brand[role]
  const literal = value.startsWith('{') ? value.slice(1, -1).split('.').reduce((obj, key) => obj[key], tokens).value : value
  return color(literal).replace(/ff$/i, '')
}
for (const file of ['index.html', 'public/logo/index.html']) {
  const html = readFileSync(file, 'utf8')
  const theme = /(<meta name="theme-color" content=")#[0-9a-f]+"/i
  assert.match(html, theme)
  sync(file, html.replace(theme, `$1${hex('dominant')}"`))
}
const manifest = 'public/site.webmanifest'
const data = JSON.parse(readFileSync(manifest, 'utf8'))
data.background_color = hex('light')
data.theme_color = hex('dominant')
sync(manifest, JSON.stringify(data, null, 2) + '\n')
console.log(`${declarations.size} variabili, ${styles.length} stili tipografici.`)
