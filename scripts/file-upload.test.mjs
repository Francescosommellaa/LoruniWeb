import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readdirSync, readFileSync } from 'node:fs'
import { localPolicy, selectionError, inspectHeader, simulatedApproval } from '../studio/upload-policy.ts'

const image = { name: 'Sera.JPG', type: 'image/jpeg', size: 10_000_000 }
const images = localPolicy({ profile: 'images', multiple: true })
const pdf = { name: 'Menu.pdf', type: 'application/pdf', size: 20_000_000 }

test('nessun profilo implicito, CDR reale assente, accept restringe soltanto', () => {
  for (const profile of [undefined, 'unknown', 'documents', 'constructor']) {
    assert.ok(selectionError(localPolicy({ profile }), [image]))
  }
  for (const profile of ['attachments', 'documents', 'images']) {
    assert.ok(selectionError(localPolicy({ profile }), [pdf]))
  }
  for (const accept of ['*', 'image/*', '.jpg, .exe', 'image/png', '', '.pdf']) {
    assert.ok(selectionError(localPolicy({ profile: 'attachments', accept }), [image]))
  }
  assert.equal(selectionError(localPolicy({ profile: 'images', accept: '.jpg' }), [image]), undefined)
  assert.ok(selectionError(localPolicy({ profile: 'images', accept: '.jpeg' }), [image]))
})

test('nomi pericolosi, estensioni estranee e tipo incoerente', () => {
  for (const name of ['../a.jpg', 'a\\b.jpg', 'aux.jpg', 'a.php.jpg', 'a%00.jpg', 'a:b.jpg',
    '.jpg', '-a.jpg', 'a\u202ejpg.jpg', 'a.jpg ', 'a'.repeat(200) + '.jpg',
    ...'svg html xml js exe zip doc docx xlsx pptx rar tar sh'.split(' ').map(ext => 'a.' + ext)]) {
    assert.ok(selectionError(images, [{ ...image, name }]), name)
  }
  assert.ok(selectionError(images, [{ ...image, type: 'image/png' }]))
})

test('intestazioni locali incoerenti o illeggibili non producono una selezione', async () => {
  for (const [type, header] of [['image/jpeg', 'ffd8ffe0'], ['image/png', '89504e470d0a1a0a'],
    ['image/webp', '524946460000000057454250']]) {
    const file = new File([Buffer.from(header, 'hex')], 'a', { type })
    assert.equal(await inspectHeader(file), true)
    assert.equal(await inspectHeader(new File(['<html>'], 'a', { type })), false)
    assert.equal(await inspectHeader(new File([file.slice(0, 2)], 'a', { type })), false)
  }
  assert.equal(await inspectHeader({ slice() { throw Error() } }), false)
})

test('limiti applicati al lotto e alle scelte precedenti, anche con override', () => {
  const high = localPolicy({ profile: 'images', multiple: true, maxFiles: 50, maxFileSize: 1e9, maxTotalSize: 1e9 })
  assert.equal(selectionError(high, Array(5).fill(image)), undefined)
  assert.ok(selectionError(high, [image], Array(5).fill(image)))
  const small = { ...image, size: 5 }
  assert.equal(selectionError(high, Array(10).fill(small)), undefined)
  assert.ok(selectionError(high, Array(11).fill(small)))
  for (const size of [0, -1, NaN, 10_000_001]) assert.ok(selectionError(high, [{ ...image, size }]))
  for (const limit of [{ maxFileSize: 4 }, { maxTotalSize: 4 }, { maxFiles: 0 }, { maxFiles: NaN }]) {
    assert.ok(selectionError(localPolicy({ profile: 'images', ...limit }), [small]))
  }
  assert.ok(selectionError(localPolicy({ profile: 'images' }), [small, small]))
})

test('contratto simulato chiuso senza autorizzazione, controlli o sanificazione', () => {
  const checks = { authenticated: true, authorized: true, quarantined: true, clean: true,
    validStructure: true, signature: true, effectiveMime: image.type, reencoded: true, pixels: 25_000_000 }
  assert.equal(simulatedApproval('images', image, checks), true)
  for (const key of Object.keys(checks)) {
    assert.equal(simulatedApproval('images', image, { ...checks, [key]: undefined }), false, key)
  }
  for (const invalid of [{ authorized: false }, { authenticated: false }, { pixels: 25_000_001 },
    { pixels: 0 }, { clean: false }, { effectiveMime: 'text/html' }]) {
    assert.equal(simulatedApproval('attachments', image, { ...checks, ...invalid }), false)
  }
  const document = { ...checks, effectiveMime: pdf.type, cdr: true, pages: 100 }
  assert.equal(simulatedApproval('documents', pdf, document), true)
  assert.equal(simulatedApproval('images', pdf, document), false)
  assert.equal(simulatedApproval('documents', image, checks), false)
  for (const invalid of [{ cdr: false }, { cdr: undefined }, { pages: 101 }, { pages: -1 }]) {
    assert.equal(simulatedApproval('attachments', pdf, { ...document, ...invalid }), false)
  }
  assert.equal(simulatedApproval('attachments', { ...pdf, size: pdf.size + 1 }, document), false)
})

test('nessun canale per invio, persistenza o rendering di file locali', () => {
  assert.match(readFileSync('studio/_headers', 'utf8'), /form-action 'none'.*connect-src 'none'/)
  const examples = readdirSync('studio/file-upload').map(name => 'file-upload/' + name)
  assert.ok(examples.length >= 5)
  for (const file of ['FileUpload.tsx', 'FileUploadPage.tsx', 'upload-policy.ts', ...examples]) {
    assert.doesNotMatch(readFileSync('studio/' + file, 'utf8'),
      /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|createObjectURL|FileReader|localStorage|indexedDB|dangerouslySetInnerHTML|<(?:img|iframe|object|embed)\b/)
  }
})
