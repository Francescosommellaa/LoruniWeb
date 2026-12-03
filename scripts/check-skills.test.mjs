import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { appendFileSync, copyFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
function fixture(context) {
  const directory = mkdtempSync(join(tmpdir(), 'loruni-website-skill-check-'))
  context.after(() => {
    const target = realpathSync(directory)
    assert.equal(dirname(target), realpathSync(tmpdir()))
    assert.ok(basename(target).startsWith('loruni-website-skill-check-'))
    rmSync(target, { recursive: true, force: true })
  })
  const manifest = JSON.parse(readFileSync(join(root, '.agents/skills.lock.json'), 'utf8'))
  manifest.skills = manifest.skills.filter(skill => skill.name === 'context-first-ux')
  const skill = manifest.skills[0]
  mkdirSync(join(directory, 'scripts'), { recursive: true })
  mkdirSync(join(directory, '.agents/skill-references'), { recursive: true })
  copyFileSync(join(root, 'scripts/check-skills.mjs'), join(directory, 'scripts/check-skills.mjs'))
  cpSync(join(root, '.agents/skills/context-first-ux'), join(directory, '.agents/skills/context-first-ux'), { recursive: true })
  copyFileSync(join(root, skill.source.path), join(directory, skill.source.path))
  const save = () => writeFileSync(join(directory, '.agents/skills.lock.json'), JSON.stringify(manifest))
  save()
  const run = (...args) => {
    const result = spawnSync(process.execPath, [join(directory, 'scripts/check-skills.mjs'), ...args], { encoding: 'utf8', windowsHide: true })
    return { status: result.status, output: result.stdout + result.stderr }
  }
  return { directory, skill, save, run }
}

test('complete user package validates without fabricating a license', context => {
  const { run } = fixture(context)
  const result = run()
  assert.equal(result.status, 0, result.output)
})
test('changed original archive fails even when sealing', context => {
  const { directory, skill, run } = fixture(context)
  appendFileSync(join(directory, skill.source.path), 'changed')
  const result = run('--seal')
  assert.notEqual(result.status, 0)
  assert.match(result.output, /Original archive drift/)
})
test('missing reference cannot be concealed by sealing', context => {
  const { directory, run } = fixture(context)
  unlinkSync(join(directory, '.agents/skills/context-first-ux/references/discovery.md'))
  assert.notEqual(run('--seal').status, 0)
})
test('license requirement remains for existing source policy', context => {
  const { skill, save, run } = fixture(context)
  delete skill.source
  save()
  const result = run()
  assert.notEqual(result.status, 0)
  assert.match(result.output, /UPSTREAM-LICENSE/)
})
test('unknown source policy fails rather than bypassing license checks', context => {
  const { skill, save, run } = fixture(context)
  skill.source.type = 'unreviewed'
  save()
  const result = run()
  assert.notEqual(result.status, 0)
  assert.match(result.output, /Unsupported skill source/)
})
