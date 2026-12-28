import test from 'node:test'
import assert from 'node:assert/strict'
import { editTime, parseTime, timeAllowed, timeOptions } from '../src/components/clock-time.ts'

test('strict HH:mm and partial changes without truncation', () => {
  for (const value of ['00:00', '09:03', '23:59']) assert.equal(parseTime(value), value)
  for (const value of ['24:00', '12:60', '9:30', '12:3', '99:99', ' 12:00', '12:00Z', '12:00:00', '12:00\n']) {
    assert.equal(parseTime(value), null)
  }
  assert.deepEqual(editTime('2135', 4), ['21:35', 5])
  assert.deepEqual(editTime('2:35', 1), ['2:35', 1])
  assert.deepEqual(editTime('21:', 3), ['21:', 3])
  assert.deepEqual(editTime(':', 0, '2:'), ['', 0])
  for (const value of ['2460', '12000', '12.30', '12::30', '2h3m']) {
    assert.equal(parseTime(editTime(value, value.length)[0]), null)
  }
})

test('overnight is explicit, inclusive and respects both step and excluded times', () => {
  const limits = { minTime: '22:15', maxTime: '02:30', minuteStep: 15, isTimeDisabled: t => t === '00:15' }
  const night = { ...limits, allowOvernight: true }
  for (const time of ['22:15', '23:45', '00:00', '02:30']) {
    assert.equal(timeAllowed(time, limits), false)
    assert.equal(timeAllowed(time, night), true)
  }
  for (const time of ['22:00', '02:45', '00:15', '22:16', '24:00', '21:60']) {
    assert.equal(timeAllowed(time, night), false)
  }
  const options = timeOptions(night)
  assert.deepEqual(options[22], [15, 30, 45])
  assert.deepEqual(options[0], [0, 30, 45])
  assert.deepEqual(options[12], [])
  assert.deepEqual(options[2], [0, 15, 30])
})

test('ordinary, equal, one-sided and malformed limits', () => {
  assert.ok(timeAllowed('14:07', { minuteStep: 7 }))
  assert.ok(!timeAllowed('14:08', { minuteStep: 7 }))
  assert.ok(timeAllowed('10:00', { minTime: '10:00', maxTime: '10:00', allowOvernight: true }))
  assert.ok(!timeAllowed('10:01', { minTime: '10:00', maxTime: '10:00', allowOvernight: true }))
  for (const config of [{ minTime: '10:01' }, { maxTime: '09:59' }, { minTime: '08:60' }, { maxTime: '28:00' },
    ...[0, -2, 1.5, 61, NaN].map(minuteStep => ({ minuteStep }))]) assert.ok(!timeAllowed('10:00', config))
})

test('TimePicker cannot be nested inside a command', async () => {
  const { audit } = await import('./control-audit.mjs')
  for (const source of ['<Button><TimePicker/></Button>', '<Link href="/"><TimePicker/></Link>']) {
    assert.ok(audit({ 'view.tsx': source }).length, source)
  }
})
