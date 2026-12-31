import assert from 'node:assert/strict'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import type { Linter } from 'eslint'

import type { DecisionRelaxation } from '../../../(decision)/relaxation/type.ts'
import type { Decision } from '../../../decision/type.ts'
import { buildProject } from '../../build/function.ts'

import { listProjectOutgrown } from './function.ts'

const baseline: readonly Linter.Config[] = [
  {
    rules: {
      eqeqeq: 'error',
      'max-params': ['error', { max: 1 }],
      'no-console': 'error',
    },
  },
]
const files: readonly string[] = ['src/(kind)/a.js', 'src/b.js']

const clean = 'export const value = 1\n'
const noisy = 'console.log(1)\n'

function relax(
  rule: string,
  file: string,
  entry: Linter.RuleEntry = 'off'
): DecisionRelaxation {
  return {
    decided: '2026-12-31',
    entry,
    files: [file],
    kind: 'relaxation',
    lesson: 'x',
    reason: 'y',
    rule,
  }
}

async function list(
  source: string,
  decision: readonly Decision[],
  extra: readonly Linter.Config[] = []
): Promise<DecisionRelaxation[]> {
  const cwd = await mkdtemp(path.join(tmpdir(), 'taut-outgrown-'))
  await mkdir(path.join(cwd, 'src/(kind)'), { recursive: true })
  await Promise.all([
    writeFile(path.join(cwd, 'src/(kind)/a.js'), clean),
    writeFile(path.join(cwd, 'src/b.js'), source),
  ])
  const { config } = buildProject({
    decision,
    layer: [{ baseline, decision: [] }],
  })
  return await listProjectOutgrown({
    config: [...config, ...extra],
    cwd,
    decision,
    files,
  })
}

await test('a relaxation the code still breaks is kept', async () => {
  const decision = [relax('no-console', 'src/b.js')]
  assert.deepEqual(await list(noisy, decision), [])
})

await test('a relaxation nothing breaks any more is outgrown', async () => {
  const decision = [relax('no-console', 'src/b.js')]
  assert.deepEqual(await list(clean, decision), decision)
})

await test('records on one rule are judged one by one', async () => {
  const needed = relax('no-console', 'src/b.js')
  const outgrown = relax('no-console', 'src/(kind)/*.js')
  assert.deepEqual(await list(noisy, [needed, outgrown]), [outgrown])
})

await test('records on several rules are judged apart', async () => {
  const needed = relax('no-console', 'src/b.js')
  const outgrown = relax('eqeqeq', 'src/b.js')
  assert.deepEqual(await list(noisy, [outgrown, needed]), [outgrown])
})

await test('a loosened option is judged against the baseline’s', async () => {
  const decision = [relax('max-params', 'src/b.js', ['error', { max: 2 }])]
  const two = 'export const add = (left, right) => left + right\n'
  const one = 'export const same = (value) => value\n'
  assert.deepEqual(await list(two, decision), [])
  assert.deepEqual(await list(one, decision), decision)
})

await test('an inline disable already covers the finding', async () => {
  const decision = [relax('no-console', 'src/b.js')]
  const covered = `// eslint-disable-next-line no-console -- z\n${noisy}`
  assert.deepEqual(await list(covered, decision), decision)
})

await test('a file that cannot be parsed proves nothing', async () => {
  const decision = [relax('no-console', 'src/b.js')]
  assert.deepEqual(await list('const =\n', decision), [])
})

await test('a record that changes no setting is left to the stale check', async () => {
  const decision = [relax('no-console', 'src/gone.js')]
  assert.deepEqual(await list(clean, decision), [])
})

await test('config added after the records stays in force', async () => {
  const decision = [relax('no-console', 'src/b.js')]
  const extra: Linter.Config[] = [
    { rules: { 'no-console': ['error', { allow: ['log'] }] } },
  ]
  assert.deepEqual(await list(noisy, decision, extra), [])
})

await test('only relaxations can be outgrown', async () => {
  const decision: Decision[] = [
    {
      decided: '2026-12-31',
      files: ['src/b.js'],
      kind: 'measure',
      options: [{ max: 2 }],
      reason: 'y',
      rule: 'max-params',
    },
  ]
  assert.deepEqual(await list(clean, decision), [])
})
