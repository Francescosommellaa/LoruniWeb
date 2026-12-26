import { createHash } from 'node:crypto'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'

test('il CSS condiviso conserva gli alias e separa errore e azioni', () => {
  const file = 'public/design-system.css'
  assert.ok(existsSync(file), 'Manca il foglio condiviso')
  const css = readFileSync(file, 'utf8')
  assert.match(css, /--colori-semantici-ui-action-primary: var\(--colori-base-earth-200\)/)
  assert.match(css, /--colori-semantici-ui-status-error-foreground: var\(--colori-base-status-red-800\)/)
  assert.doesNotMatch(css, /action-danger/i)
  assert.match(css, /--dimensions-control-height-touch: 3rem/)
  assert.match(css, /--effect-shadow-low: 0px 4px 12px 0px #1d1d211f/)
  assert.match(css, /--gradient-gradients-linear-1: linear-gradient\(72\.57802117422693deg, .*#242121ff 6%/)
  assert.match(css, /--gradient-gradients-radial-1: radial-gradient\(.*#cd451eff 59%/)
  assert.match(css, /--typography-ui-body-m-font-family: 'Arimo'/)
  assert.match(css, /--typography-brand-editorial-m-font-style: italic/)
  assert.equal(css.match(/\.type-(ui|brand)-/g)?.length, 22)
})

test('ogni combinazione ufficiale mantiene il disegno SVG e il file sorgente corretto', () => {
  const { derivatives } = JSON.parse(readFileSync('docs/brand-assets.json', 'utf8'))
  assert.equal(new Set(derivatives.map(d => d.output)).size, 28)
  assert.equal(new Set(derivatives.map(d => d.source)).size, 28)
  for (const { tone, source, output, width, height } of derivatives) {
    const svg = readFileSync(output, 'utf8')
    assert.ok(source.includes(tone === 'ink' ? 'Colore=Nero' : 'Colore=Bianco'))
    assert.equal(svg.slice(svg.indexOf('>')), readFileSync(source, 'utf8').replaceAll('\r\n', '\n').replace(/^[^>]*/, ''))
    assert.ok(svg.includes(`width="${width}" height="${height}"`))
  }
})

test('il completo conserva entrambe le diciture e l’orizzontale solo cocktail bar', () => {
  const { derivatives } = JSON.parse(readFileSync('docs/brand-assets.json', 'utf8'))
  // Verified against the artwork, including the reversed labels in the white exports.
  for (const [variant, tone, color, type] of [
    ['full', 'ink', 'Nero', 'Logo Completo'],
    ['full', 'paper', 'Bianco', 'Logo Orizzontale'],
    ['horizontal', 'ink', 'Nero', 'Logo Orizzontale'],
    ['horizontal', 'paper', 'Bianco', 'Logo Completo'],
  ]) {
    for (const background of ['transparent', 'solid']) {
      const solid = background === 'solid'
      const output = `public/brand/${variant}-${tone}${solid ? '-solid' : ''}.svg`
      const source = `Logo/SVG/Colore=${color}, Tipo=${type}${solid ? '' : ', Sfondo=Trasparente'}.svg`
      const asset = derivatives.find(item => item.output === output)
      assert.equal(asset?.variant, variant, output)
      assert.equal(asset.tone, tone, output)
      assert.equal(asset.background, background, output)
      assert.equal(asset.source, source, output)
    }
  }
})

test('ogni pagina seleziona un solo ICO ufficiale per tema, con versione legata ai byte', () => {
  const variants = [
    ['light', 'Logo Nero.ico', 'favicon.ico'],
    ['dark', 'Logo Bianco.ico', 'favicon-dark.ico'],
  ]
  for (const file of ['index.html', 'public/logo/index.html', 'studio/index.html']) {
    const icons = readFileSync(file, 'utf8').match(/<link rel="icon"[^>]+>/g)
    assert.equal(icons?.length, 2, file)
    for (const [theme, source, output] of variants) {
      const expected = readFileSync('Logo/' + source)
      const version = createHash('sha256').update(expected).digest('hex').slice(0, 12)
      const matching = icons.filter(tag => tag.includes(`media="(prefers-color-scheme: ${theme})"`))
      assert.equal(matching.length, 1, file + ' ' + theme)
      const base = file === 'index.html' ? '%BASE_URL%' : '/'
      assert.ok(matching[0].includes(`href="${base}${output}?v=${version}"`), file + ' ' + theme)
      assert.ok(readFileSync('public/' + output).equals(expected), source)
    }
  }
  assert.ok(!existsSync('Logo/Favicon.ico') && !existsSync('public/brand/favicon.svg'))
})
