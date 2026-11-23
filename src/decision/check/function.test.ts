import assert from 'node:assert/strict'
import { mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import type { ESLint, Linter } from 'eslint'

import type { DecisionHandover } from '../../(decision)/handover/type.ts'
import type { DecisionMeasure } from '../../(decision)/measure/type.ts'
import type { DecisionRelaxation } from '../../(decision)/relaxation/type.ts'
import type { Layer } from '../../layer/type.ts'
import { buildDecisionConfig } from '../config/build/function.ts'

import { checkDecision } from './function.ts'

const layer: Layer = {
  baseline: [
    { rules: { 'max-params': ['error', { max: 1 }], 'no-console': 'error' } },
  ],
  decision: [],
}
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
  return await mkdtemp(path.join(tmpdir(), 'taut-check-'))
}

function configured(
  configs: readonly Linter.Config[],
  cwd: string
): ESLint.Options {
  return { cwd, overrideConfig: [...configs], overrideConfigFile: true }
}

await test('a config built from the layers and the records passes', async () => {
  const cwd = await makeCwd()
  const actual = configured(
    [...layer.baseline, { files: ['tool/**'], rules: { 'no-console': 'off' } }],
    cwd
  )
  assert.deepEqual(
    await checkDecision({
      actual,
      cwd,
      decision: [toolConsole],
      files,
      layer: [layer],
    }),
    { stale: [], undecided: [], unowned: [] }
  )
})

await test('a layer’s own records are checked like the project’s', async () => {
  const cwd = await makeCwd()
  const actual = configured(
    [...layer.baseline, { files: ['tool/**'], rules: { 'no-console': 'off' } }],
    cwd
  )
  assert.deepEqual(
    await checkDecision({
      actual,
      cwd,
      decision: [],
      files,
      layer: [{ ...layer, decision: [toolConsole] }],
    }),
    { stale: [], undecided: [], unowned: [] }
  )
})

await test('a rule changed without a record is undecided, per file', async () => {
  const cwd = await makeCwd()
  const actual = configured(
    [...layer.baseline, { rules: { 'max-params': ['error', { max: 4 }] } }],
    cwd
  )
  const { undecided } = await checkDecision({
    actual,
    cwd,
    decision: [],
    files,
    layer: [layer],
  })
  assert.deepEqual(
    undecided.map(({ difference, file }) => [file, difference.rule]),
    [
      ['src/a.js', 'max-params'],
      ['tool/b.js', 'max-params'],
    ]
  )
})

await test('a record that changes nothing is stale', async () => {
  const cwd = await makeCwd()
  const idle: DecisionRelaxation = { ...toolConsole, entry: 'error' }
  const { stale } = await checkDecision({
    actual: configured(layer.baseline, cwd),
    cwd,
    decision: [idle],
    files,
    layer: [layer],
  })
  assert.deepEqual(stale, [idle])
})

await test('a layer’s record that changes nothing is stale too', async () => {
  const cwd = await makeCwd()
  const idle: DecisionRelaxation = { ...toolConsole, entry: 'error' }
  const { stale } = await checkDecision({
    actual: configured(layer.baseline, cwd),
    cwd,
    decision: [],
    files,
    layer: [{ ...layer, decision: [idle] }],
  })
  assert.deepEqual(stale, [idle])
})

await test('a record whose files match none checked is stale', async () => {
  const cwd = await makeCwd()
  const elsewhere: DecisionRelaxation = { ...toolConsole, files: ['bin/**'] }
  const { stale } = await checkDecision({
    actual: configured(layer.baseline, cwd),
    cwd,
    decision: [elsewhere],
    files,
    layer: [layer],
  })
  assert.deepEqual(stale, [elsewhere])
})

function maxParameters(max: number): DecisionMeasure {
  return {
    decided: '2026-11-17',
    kind: 'measure',
    options: [{ max }],
    reason: 'a chosen measure',
    rule: 'max-params',
  }
}

await test('a record a later layer decides again is superseded, not stale', async () => {
  const cwd = await makeCwd()
  const first = maxParameters(2)
  const second = maxParameters(3)
  const layers = [
    { ...layer, decision: [first] },
    { baseline: [], decision: [second] },
  ]
  assert.deepEqual(
    await checkDecision({
      actual: configured(
        [
          ...layer.baseline,
          buildDecisionConfig(first),
          buildDecisionConfig(second),
        ],
        cwd
      ),
      cwd,
      decision: [],
      files,
      layer: layers,
    }),
    { stale: [], undecided: [], unowned: [] }
  )
})

await test('within one layer, a record decided again is stale', async () => {
  const cwd = await makeCwd()
  const first = maxParameters(2)
  const second = maxParameters(3)
  const { stale } = await checkDecision({
    actual: configured(
      [
        ...layer.baseline,
        buildDecisionConfig(first),
        buildDecisionConfig(second),
      ],
      cwd
    ),
    cwd,
    decision: [],
    files,
    layer: [{ ...layer, decision: [first, second] }],
  })
  assert.deepEqual(stale, [first])
})

function handOver(by: string): DecisionHandover {
  return {
    by,
    decided: '2026-11-16',
    kind: 'handover',
    reason: 'one owner per concern',
    rule: 'no-console',
  }
}

await test('a hand-over to a rule that is on is owned', async () => {
  const cwd = await makeCwd()
  const handover = handOver('max-params')
  assert.deepEqual(
    await checkDecision({
      actual: configured(
        [...layer.baseline, buildDecisionConfig(handover)],
        cwd
      ),
      cwd,
      decision: [handover],
      files,
      layer: [layer],
    }),
    { stale: [], undecided: [], unowned: [] }
  )
})

await test('a hand-over to a rule that is off is unowned, per file', async () => {
  const cwd = await makeCwd()
  const handover = handOver('no-alert')
  const { unowned } = await checkDecision({
    actual: configured([...layer.baseline, buildDecisionConfig(handover)], cwd),
    cwd,
    decision: [handover],
    files,
    layer: [layer],
  })
  assert.deepEqual(
    unowned.map(({ decision, file }) => [file, decision.by]),
    [
      ['src/a.js', 'no-alert'],
      ['tool/b.js', 'no-alert'],
    ]
  )
})
