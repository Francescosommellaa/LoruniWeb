// Static guard for the Design System. Visual equality still needs the browser audit.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const read = file => readFileSync(file, 'utf8')
const style = /\.css$/
const source = /\.(?:tsx?|css)$/
const files = ['src/components', 'src/styles', 'studio'].flatMap(dir =>
  readdirSync(dir, { recursive: true }).filter(name => source.test(name)).map(name => join(dir, name).replaceAll('\\', '/')))
const timing = /(?:^|[^\w-])[-+]?(?:\d+(?:\.\d+)?|\.\d+)m?s\b|(?<![\w-])(?:ease(?:-in-out|-in|-out)?|cubic-bezier|steps|linear)(?![\w-])/
const scriptMotion = /(?:matchMedia\(\s*['"\x60][^'"\x60]*prefers-reduced-motion|\b(?:duration|easing|animationDuration|transitionDuration)\s*[:=]\s*['"\d.]|\.animate\s*\(|animationIterationCount\s*=)/
function localTiming(file, code) {
  const clean = code.replace(/\/\*[\s\S]*?\*\//g, '')
  if (!style.test(file)) return scriptMotion.test(clean)
  return timing.test(clean) || /@keyframes\s+(?:select-confirm|elastic-bounce|impulso-soft)\b/.test(clean)
}

for (const example of ['transition: opacity .27s', 'animation: demo 180ms', 'transition-timing-function: ease-in-out', 'animation: k linear', '--speed: 203ms']) {
  assert.ok(localTiming('Example.css', example), example)
}
assert.ok(!localTiming('Example.css', 'transition: opacity var(--motion-fade); background: linear-gradient(red, blue)'))
assert.ok(localTiming('Example.tsx', 'el.animate(frames, { duration: 230 })'))
assert.ok(!localTiming('Example.tsx', 'const duration = motion.cursor'))

const errors = []
for (const file of files) {
  const code = read(file)
  if (localTiming(file, code)) errors.push(file + ' · definizione locale del movimento')
}
const uses = {
  'src/components/SelectOptions.tsx': 'Exploration',
  'studio/navigation-link/TopicNav.tsx': 'Exploration',
  'studio/navigation-link/Vertical.tsx': 'Exploration',
  'studio/Studio.tsx': 'Exploration',
  'studio/navigation-link/SectionNav.tsx': 'useSectionLine',
  'src/components/StatusDot.tsx': 'repeatOnEntry',
  'src/components/Skeleton.tsx': 'repeatOnEntry',
  'src/components/Toast.tsx': 'afterFade',
  'src/components/Banner.tsx': 'afterFade',
  'src/components/ActionButton.tsx': 'afterFade',
}
for (const [file, name] of Object.entries(uses)) {
  const code = read(file)
  if (!code.includes('/motion/') || code.split(name).length < 3) errors.push(file + ' · riutilizzare ' + name)
}
for (const name of ['Modal', 'DestructiveActionModal', 'Toast', 'Tooltip', 'Foglio']) {
  const file = 'src/components/' + name + '.tsx'
  if (!read(file).includes('motion-panel')) errors.push(file + ' · usare il movimento del pannello')
}
for (const name of ['IconCircle', 'Error']) {
  const file = 'src/components/' + name + '.tsx'
  if (!read(file).includes('motion-scale')) errors.push(file + ' · usare la scala di ingresso')
}
// Check references as well as definitions. A missing variable silently drops the
// entire CSS declaration, including unrelated transitions in the same list.
const pages = ['src/Home.css', 'src/index.css', 'src/pages/legal/legal.css']
for (const page of pages) {
  if (localTiming(page, read(page))) errors.push(page + ' · definizione locale del movimento')
}
const invalidName = /--var\(|var\(\s*var\(/
assert.ok(invalidName.test('--var(--motion-out): ease-out'))
assert.ok(!invalidName.test('opacity var(--motion-detail)'))
const sheets = [...files.filter(file => style.test(file)), ...pages,
  ...readdirSync('src/motion').filter(file => style.test(file)).map(file => 'src/motion/' + file)]
const declared = new Set([...read('src/motion/tokens.css').matchAll(/(--motion-[\w-]+):/g)].map(m => m[1]))
for (const file of sheets) {
  const css = read(file)
  if (invalidName.test(css)) errors.push(file + ' · nome di variabile non valido')
  for (const [, token] of css.matchAll(/var\((--motion-[\w-]+)/g)) {
    if (!declared.has(token)) errors.push(file + ' · token mancante ' + token)
  }
  if (!file.startsWith('src/motion/') && /--motion-[\w-]+\s*:/.test(css)) errors.push(file + ' · ridefinizione locale')
}
for (const [family, names] of Object.entries({
  'motion-progress': ['Misura', 'ProgressBar', 'Scia'],
  'motion-rise': ['EmptyState', 'Filters'],
})) {
  for (const name of names) {
    if (!read('src/components/' + name + '.tsx').includes(family)) errors.push(name + ' · usare ' + family)
  }
}
for (const entry of ['src/main.tsx', 'studio/main.tsx']) {
  if (!read(entry).includes('/motion/index.css')) errors.push(entry + ' · stili comuni mancanti')
}
assert.deepEqual(errors, [], 'Motion System · verificare le primitive in src/motion')
console.log('Motion System · ' + (files.length + pages.length) + ' sorgenti esaminate, riuso e prove negative OK')
