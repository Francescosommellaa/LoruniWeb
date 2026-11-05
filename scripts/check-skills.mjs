import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const manifestPath = resolve(root, '.agents/skills.lock.json')
const lock = JSON.parse(await readFile(manifestPath, 'utf8'))
const seal = process.argv.includes('--seal')
const ignored = new Set(['__pycache__', '.cache', 'bin'])

async function treeHash(directory) {
  const hash = createHash('sha256')
  let count = 0
  async function visit(dir, prefix = '') {
    for (const entry of (await readdir(dir, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name, 'en'))) {
      if (ignored.has(entry.name) || entry.name.endsWith('.pyc')) continue
      const name = `${prefix}${entry.name}`
      if (entry.isDirectory()) await visit(resolve(dir, entry.name), `${name}/`)
      else {
        const bytes = await readFile(resolve(dir, entry.name))
        const utf8 = bytes.toString('utf8')
        const normalized = !bytes.includes(0) && Buffer.from(utf8).equals(bytes) ? Buffer.from(utf8.replaceAll('\r\n', '\n')) : bytes
        hash.update(name).update('\0').update(normalized).update('\0')
        count++
      }
    }
  }
  await visit(directory)
  return { sha256: hash.digest('hex'), files: count }
}

for (const skill of lock.skills) {
  const dir = resolve(root, '.agents/skills', skill.name)
  const text = await readFile(resolve(dir, 'SKILL.md'), 'utf8')
  if (!/^---\r?\n[\s\S]*?\bname:\s*.+[\s\S]*?\r?\n---/.test(text)) throw new Error(`Missing frontmatter: ${skill.name}`)
  await readFile(resolve(dir, 'UPSTREAM-LICENSE'))
  for (const required of skill.requiredFiles ?? []) await readFile(resolve(dir, required))
  const actual = await treeHash(dir)
  if (seal) Object.assign(skill, actual)
  else if (skill.sha256 !== actual.sha256 || skill.files !== actual.files) throw new Error(`Skill drift: ${skill.name}. Review upstream/local changes before resealing.`)
}
if (seal) await writeFile(manifestPath, `${JSON.stringify(lock, null, 2)}\n`)
console.log(`${seal ? 'Sealed' : 'Verified'} ${lock.skills.length} project skills, sources, licenses and content digests.`)
