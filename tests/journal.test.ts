import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { seed } from '../src/domain/demo'
import {
  defaults,
  entry,
  score,
  suggest,
  calendar,
} from '../src/domain/journal'

const logs = seed('2026-01-03', {
  ...defaults,
  demo: true,
  consentedAt: new Date().toISOString(),
})
const entries = Object.values(logs)
const sample = entries[0]
test('four pathways across fourteen distinct dates with today open', () => {
  assert.equal(entries.length, 14)
  assert.equal(entries[13].date, '2026-01-02')
  assert.deepEqual(
    new Set(entries.map((e) => suggest(e, logs).path)),
    new Set(['urgent', 'professional', 'peer', 'reset']),
  )
})
test('safety flag overrides a perfect score', () => {
  const good = {
    ...sample,
    mood: 5,
    stress: 1,
    quality: 5,
    energy: 5,
    sleepHours: 8,
    unsafe: true,
  }
  assert.equal(score(good), 100)
  assert.equal(suggest(good, {}).path, 'urgent')
})
test('stress plus short sleep requires adjacent local nights', () => {
  const night = { ...sample, sleepHours: 6, stress: 4, date: '2026-01-01' }
  assert.equal(suggest(night, { '2025-12-30': night }).path, 'peer')
  assert.equal(suggest(night, { '2025-12-31': night }).path, 'professional')
  assert.deepEqual(calendar('2024-03-01', 2), ['2024-02-29', '2024-03-01'])
})
test('reject invalid signals, dates and incomplete surveys', () => {
  for (const bad of [
    { steps: 1.1 },
    { stress: 6 },
    { energy: undefined },
    { mood: 0 },
    { sleepHours: 25 },
    { screenHours: -1 },
    { date: '2025-02-29' },
    { unsafe: null },
  ]) {
    assert.equal(entry.safeParse({ ...sample, ...bad }).success, false)
  }
})
test('Python and device agree on all seed logs', () => {
  const python = execFileSync('python3', ['pipeline/recommend.py'], {
    input: JSON.stringify(entries),
    encoding: 'utf8',
  })
  assert.deepEqual(
    JSON.parse(python),
    entries.map((e) => ({
      date: e.date,
      score: score(e),
      path: suggest(e, logs).path,
    })),
  )
})
