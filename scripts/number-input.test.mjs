import assert from 'node:assert/strict'
import { test } from 'node:test'
import { numberModel } from '../src/components/number-model.ts'

test('centesimi, segno e passi non allineati senza deriva', () => {
  const m = numberModel({ step: 0.1, precision: 2, min: -1, max: 1 })
  assert.equal(m.shift(0.2, 1), 0.3)
  assert.equal(m.shift(-0.2, -1), -0.3)
  assert.equal(m.shift(m.parse('0,35'), 1), 0.45)
  assert.equal(m.shift(0.95, 1), undefined)
  assert.equal(m.shift(-1, -1), undefined)
  assert.equal(m.shift(1, -1), 0.9)
  const price = numberModel({ format: 'currency', step: 0.01 })
  let sum = 0
  for (let i = 0; i < 1000; i++) sum = price.shift(sum, 1)
  assert.equal(sum, 10)
  assert.equal(price.display(sum), '10,00 €')
  assert.equal(price.parse('1.234,56 €'), 1234.56)
  assert.equal(price.parse('111111111111111,11'), undefined)
  assert.equal(price.shift(90071992547409.9, 1), undefined)
})

test('nessuna conversione parziale, correzione o perdita di precisione', () => {
  const m = numberModel({ precision: 2, min: -10, max: 12 })
  assert.equal(m.parse(''), null)
  assert.equal(m.parse('0'), 0)
  assert.equal(m.parse('-,25'), -0.25)
  for (const raw of ['-', '1,', '1.2', '1,,2', '12,01', '-11', '2,000', '1e1', '0x1', '3€', 'NaN',
    '0.001', '5 0', '1-1', ' ', '1'.repeat(10000)]) assert.equal(m.parse(raw), undefined, raw)
  assert.throws(() => numberModel({ step: 0 }))
  assert.throws(() => numberModel({ min: 2, max: 1 }))
  assert.throws(() => numberModel({ precision: 1, step: 0.01 }))
  const micro = numberModel({ step: 1e-7 })
  assert.equal(micro.shift(2e-7, 1), 3e-7)
  assert.equal(micro.serialize(3e-7), '0.0000003')
})

test('locale, percentuali in punti e unità con andata e ritorno', () => {
  for (const locale of ['it-IT', 'en-US', 'de-DE', 'fr-FR', 'hi-IN', 'ar-EG']) {
    for (const format of ['decimal', 'percent', 'currency']) {
      const m = numberModel({ locale, format, precision: 2, currency: 'USD' })
      for (const n of [0, -1234567.89, 0.5]) {
        assert.equal(m.parse(m.display(n)), n, m.display(n))
        assert.equal(m.parse(m.edit(n)), n)
      }
    }
  }
  assert.equal(numberModel({ format: 'percent', precision: 1 }).display(12.5), '12,5%')
  const m = numberModel({ prefix: 'N°', suffix: 'ml' })
  assert.equal(m.parse(m.display(20)), 20)
  assert.equal(m.parse('20 ml'), 20)
  assert.equal(m.parse('20 cl'), undefined)
  assert.equal(numberModel({ min: 3 }).shift(null, 1), 3)
})
