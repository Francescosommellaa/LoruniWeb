import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'

const root = 'src/icons'
const files = existsSync(root) ? readdirSync(root, { recursive: true })
  .filter(name => name.endsWith('.svg')).map(name => name.replaceAll('\\', '/')).sort() : []

// Compute over relative paths and original bytes, independent of OS and directory order.
assert.equal(files.length, 140, 'Raccolta SVG ufficiale del 29 dicembre 2026')
const digest = createHash('sha256')
for (const name of files) digest.update(name).update(readFileSync(root + '/' + name))
assert.equal(digest.digest('hex'), '03276fe449e8ae1df9e0b7d2e19f33d0098963d2293e469c32b5a3b20c973dbd',
  'File o percorso diverso dalla raccolta ufficiale')
console.log('Icone Loruni: 140 originali integri')
