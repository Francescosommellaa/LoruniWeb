// Check ownership as well as tokens. An animation using a token can still be a local copy.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

const read = file => readFileSync(file, 'utf8')
const files = ['src', 'studio'].flatMap(dir => readdirSync(dir, { recursive: true })
  .filter(name => /\.(css|tsx?)$/.test(name)).map(name => dir + '/' + name.replaceAll('\\', '/')))
const library = file => file.startsWith('src/motion/')
const localCSS = /@(?:-webkit-)?keyframes\b|@starting-style\b|(?:^|[;{])\s*(?:animation|transition)(?:-[\w-]+)?\s*:\s*(?!\s*none\s*(?:!important\s*)?[;}])[^;}]+/m
const localEngine = /\b(?:frame\.(?:update|render|read)|document\.startViewTransition|[\w.]+\.animate)\s*\(/
function ownsMotion(file, code) {
  return (file.endsWith('.css') ? localCSS : localEngine).test(code.replace(/\/\*[\s\S]*?\*\//g, ''))
}
for (const rule of ['@keyframes other {}', '.x { animation: other var(--motion-open); }',
  'a{transition:var(--custom)}', '@starting-style {a{opacity:0}}', 'a{transition-duration:var(--motion-exit-time)}']) {
  assert.ok(ownsMotion('x.css', rule), rule)
}
assert.ok(!ownsMotion('x.css', '.x { transition: none; animation: none !important; }'))
assert.ok(ownsMotion('x.ts', 'frame.update(step)'))
const local = files.filter(path => !library(path) && ownsMotion(path, read(path)))
assert.deepEqual(local, [], 'Meccanismi fuori da src/motion')

const sheets = files.filter(f => library(f) && f.endsWith('.css'))
const css = sheets.map(read).join('\n')
const frames = [...css.matchAll(/@keyframes\s+([\w-]+)/g)].map(m => m[1])
assert.equal(frames.length, new Set(frames).size, 'Sequenze duplicate')
const owners = {
  'Shaker': 'motion-shake', 'NumberInput': 'stepNumber', 'StatusDot': 'Pulse',
  'Skeleton': 'Shimmer', 'ControlSurface': 'Wave', 'ActionButton': 'MotionGlyph',
  'Collapse': 'Reveal', 'Switch': 'snapSwitch', 'ChoiceSwitch': 'snapSwitch',
  'Slider': 'rebound', 'RangeSlider': 'rebound', 'Feedback': 'rebound',
  'Checkbox': 'choicePress', 'RadioButton': 'choicePress', 'Scroller': 'horizontalWheel',
  'cursor/Cursor': 'animateCursor',
}
for (const [component, symbol] of Object.entries(owners)) {
  const code = read('src/components/' + component + '.tsx')
  if (symbol.startsWith('motion-')) {
    assert.ok(css.includes('.' + symbol) && code.includes(symbol), component)
  } else {
    assert.ok(code.split(symbol).length >= 3 && code.includes('/motion/'), component + ' · ' + symbol)
  }
}
for (const name of ['shaker-parisienne', 'number-step', 'status-dot-pulse', 'skeleton-smoke',
  'action-step', 'button-flow', 'switch-snap', 'theme-smoke', 'impulso-soft', 'elastic-bounce']) {
  assert.ok(frames.includes(name) && css.includes('animation: ' + name + ' '), name)
}
console.log('Primitive · ' + files.length + ' sorgenti, ' + frames.length + ' sequenze, proprietà e consumatori OK')
