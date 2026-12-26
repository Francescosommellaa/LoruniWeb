import { createHash } from 'node:crypto'
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const check = process.argv.includes('--check')
const sha256 = (data) => createHash('sha256').update(data).digest('hex')
const outputs = new Map()
const sourceFiles = []

async function inventory(directory) {
  for (const entry of (await readdir(directory, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name, 'en'))) {
    const file = resolve(directory, entry.name)
    if (entry.isDirectory()) await inventory(file)
    else sourceFiles.push({ path: relative(root, file).replaceAll('\\', '/'), sha256: sha256(await readFile(file)) })
  }
}
await inventory(resolve(root, 'Logo'))

// Visible bounds measured on the transparent exports, with a small safety margin.
// Completo and Orizzontale intentionally follow the filenames in both tones.
const forms = {
  full: ['Logo Completo', [53, 140, 294, 120]],
  horizontal: ['Logo Orizzontale', [53, 140, 294, 120]],
  vertical: ['Logo Verticale', [134, 106, 133, 182]],
  wordmark: ['Logotipo', [85, 160, 231, 80]],
  icon: ['Pittogramma', [127, 86, 147, 229]],
  outline: ['Outline Pittogramma', [127, 86, 147, 229]],
  badge: ['Badge', [132, 93, 136, 214]],
}
const sizes = {}
const derivatives = []
const json = data => Buffer.from(JSON.stringify(data, null, 2) + '\n')
const square = [0, 0, 400, 400]
for (const [variant, [type, crop]] of Object.entries(forms)) {
  sizes[variant] = { width: crop[2], height: crop[3] }
  for (const [tone, ink] of Object.entries({ ink: 'Nero', paper: 'Bianco' })) {
    for (const solid of [false, true]) {
      const source = `Logo/SVG/Colore=${ink}, Tipo=${type}${solid ? '' : ', Sfondo=Trasparente'}.svg`
      const svg = (await readFile(resolve(root, source), 'utf8')).replaceAll('\r\n', '\n')
      const canvas = 'width="400" height="400" viewBox="0 0 400 400"'
      if (!svg.startsWith('<svg ' + canvas) || !/<path\b/.test(svg) ||
          /<\/?(?!svg\b|path\b|g\b|rect\b|defs\b|clipPath\b|mask\b|use\b)[^/]|[\s:](?:on\w+|style)\s*=|href=(?!"#)|url\((?!#)/i.test(svg)) {
        throw new Error(`Unexpected artwork: ${source}`)
      }
      const box = solid ? square : crop
      const [, , width, height] = box
      const viewBox = box.join(' ')
      const output = `public/brand/${variant}-${tone}${solid ? '-solid' : ''}.svg`
      outputs.set(output, Buffer.from(svg.replace(canvas, `width="${width}" height="${height}" viewBox="${viewBox}"`)))
      derivatives.push({ variant, tone, background: solid ? 'solid' : 'transparent', source, output, viewBox, width, height, pathsUnchanged: true })
    }
  }
}
sizes.solid = { width: square[2], height: square[3] }
outputs.set('src/components/brand-sizes.json', json(sizes))
const appleTouchIcon = 'Logo/PNG/Colore=Bianco, Tipo=Pittogramma.png'
const png = await readFile(resolve(root, appleTouchIcon))
if (png.readUInt32BE(16) !== square[2] || png.readUInt32BE(20) !== square[3]) throw new Error('Check Apple icon and manifest dimensions')
outputs.set('public/brand/apple-touch-icon.png', png)
const favicon = 'Logo/Favicon Loruni.ico'
const ico = await readFile(resolve(root, favicon))
outputs.set('public/favicon.ico', ico)
for (const file of ['index.html', 'public/logo/index.html']) {
  const html = await readFile(resolve(root, file), 'utf8')
  const version = sha256(ico).slice(0, 12)
  const updated = html.replace(/favicon\.ico(?:\?v=[0-9a-f]+)?"/, `favicon.ico?v=${version}"`)
  outputs.set(file, Buffer.from(updated))
}
outputs.set('docs/brand-assets.json', json({
  version: 2, sourceDirectory: 'Logo', sourceFiles, derivatives,
  appIcons: { favicon, appleTouchIcon },
}))

for (const [file, content] of outputs) {
  const target = resolve(root, file)
  if (check) {
    if (!(await readFile(target)).equals(content)) throw new Error(`Stale brand asset: ${file}. Run pnpm brand:sync.`)
  } else {
    await mkdir(dirname(target), { recursive: true })
    await writeFile(target, content)
  }
}
console.log(`${check ? 'Checked' : 'Generated'} ${outputs.size} outputs from ${sourceFiles.length} preserved brand originals.`)
