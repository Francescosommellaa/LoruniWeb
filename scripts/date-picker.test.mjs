import assert from 'node:assert/strict'
import test from 'node:test'
import { parseDate, displayDate, editDate, shiftMonth, monthGrid, allowed } from '../src/components/calendar-date.ts'

test('DatePicker cannot be nested inside a link or button', async () => {
  const { audit } = await import('./control-audit.mjs')
  for (const source of ['<Button><DatePicker/></Button>', '<Link href="/"><DatePicker/></Link>']) {
    assert.ok(audit({ 'view.tsx': source }).length, source)
  }
})

test('strict civil dates and bounds', () => {
  for (const date of ['0001-01-01', '0099-11-30', '2000-02-29', '2024-02-29', '9999-12-31']) {
    assert.equal(parseDate(displayDate(date)), date)
  }
  for (const text of ['29/02/1900', '29/02/2100', '00/02/2024', '31/04/2024', '01/13/2020',
    '01/01/0000', '1/1/2001', '01/01/20000', '01/01/2000x', '01/01/2000\n']) assert.equal(parseDate(text), null)
  const limits = { minDate: '2024-02-28', maxDate: '2024-03-01', isDateDisabled: d => d === '2024-02-29' }
  for (const d of ['2024-02-27', '2024-02-29', '2024-03-02', '2024-02-30']) assert.ok(!allowed(d, limits))
  assert.ok(allowed(limits.minDate, limits) && allowed(limits.maxDate, limits))
  assert.ok(!allowed('2024-02-28', { minDate: '2024-02-30' }))
})

test('partial edits preserve other segments and invalid input remains invalid', () => {
  assert.deepEqual(editDate('29022024', 8), ['29/02/2024', 10])
  assert.deepEqual(editDate('2/02/2024', 1), ['2/02/2024', 1])
  assert.deepEqual(editDate('29/02/2024', 2), ['29/02/2024', 2])
  assert.equal(editDate('2024-02-29', 10)[0], '29/02/2024')
  for (const text of ['31042024', '290220244', '29/02/x2024', '29/022/024', '29/02/2024x']) {
    assert.equal(parseDate(editDate(text, text.length)[0]), null)
  }
})

test('Monday first, six weeks, year boundaries and leap navigation', () => {
  assert.equal(monthGrid('2024-02-01')[0], '2024-01-29')
  assert.equal(monthGrid('2024-02-01')[41], '2024-03-10')
  assert.equal(monthGrid('0001-01-01')[0], '0001-01-01')
  assert.equal(monthGrid('9999-12-31').at(-1), '')
  assert.equal(shiftMonth('2024-02-29', 12), '2025-02-28')
  assert.equal(shiftMonth('2024-01-31', -1), '2023-12-31')
})
