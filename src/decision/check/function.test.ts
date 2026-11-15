import assert from 'node:assert/strict'
import { mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import type { Linter } from 'eslint'

import type { DecisionRelaxation } from '../../(decision)/relaxation/type.ts'

import { checkDecision } from './function.ts'

const baseline: Linter.Config[] = [
  { rules: { 'max-params': ['error', { max: 1 }], 'no-console': 'error' } },
]
const files = ['src/a.js', 'tool/b.js']

const toolConsole: DecisionRelaxation = {
  decided: '2026-11-15',
  entry: 'off',
  files: ['tool/**'],
  kind: 'relaxation',
  lesson: 'stdout is the interface of a CLI, not a debug leftover',
  reason: 'tool scripts report through the console',
  rule: 'no-console',
}

async function makeCwd(): Promise<string> {
  return mkdtemp(path.join(tmpdir(), 'taut-check-'))
}

function configured(configs: Linter.Config[], cwd: string) {
  return { cwd, overrideConfig: configs, overrideConfigFile: true } as const
}

test('a config built from the baseline and its records passes', async () => {
  const cwd = await makeCwd()
  const actual = configured(
    [...baseline, { files: ['tool/**'], rules: { 'no-console': 'off' } }],
    cwd
  )
  assert.deepEqual(
    await checkDecision({
      actual,
      baseline,
      cwd,
      decisions: [toolConsole],
      files,
    }),
    { stale: [], undecided: [] }
  )
})

test('a rule changed without a record is undecided, per file', async () => {
  const cwd = await makeCwd()
  const actual = configured(
    [...baseline, { rules: { 'max-params': ['error', { max: 4 }] } }],
    cwd
  )
  const { undecided } = await checkDecision({
    actual,
    baseline,
    cwd,
    decisions: [],
    files,
  })
  assert.deepEqual(
    undecided.map(({ difference, file }) => [file, difference.rule]),
    [
      ['src/a.js', 'max-params'],
      ['tool/b.js', 'max-params'],
    ]
  )
})

test('a record that changes nothing is stale', async () => {
  const cwd = await makeCwd()
  const idle: DecisionRelaxation = {
    ...toolConsole,
    entry: 'error',
    files: ['tool/**'],
  }
  const { stale } = await checkDecision({
    actual: configured(baseline, cwd),
    baseline,
    cwd,
    decisions: [idle],
    files,
  })
  assert.deepEqual(stale, [idle])
})

test('a record whose files match none checked is stale', async () => {
  const cwd = await makeCwd()
  const elsewhere: DecisionRelaxation = { ...toolConsole, files: ['bin/**'] }
  const { stale } = await checkDecision({
    actual: configured(baseline, cwd),
    baseline,
    cwd,
    decisions: [elsewhere],
    files,
  })
  assert.deepEqual(stale, [elsewhere])
})
