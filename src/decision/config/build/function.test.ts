import assert from 'node:assert/strict'
import { test } from 'node:test'

import { buildDecisionConfig } from './function.ts'

await test('a relaxation keeps its entry and its scope', () => {
  assert.deepEqual(
    buildDecisionConfig({
      decided: '2026-11-15',
      entry: 'off',
      files: ['tool/**'],
      kind: 'relaxation',
      lesson: 'stdout is the interface of a CLI, not a debug leftover',
      reason: 'tool scripts report through the console',
      rule: 'no-console',
    }),
    {
      files: ['tool/**'],
      name: 'taut/relaxation/no-console',
      rules: { 'no-console': 'off' },
    }
  )
})

await test('a measure is the rule on, with its options, everywhere', () => {
  assert.deepEqual(
    buildDecisionConfig({
      decided: '2026-11-15',
      kind: 'measure',
      options: [{ max: 3 }],
      reason: "ESLint's default, to revisit on the fresh codebase",
      rule: 'max-params',
    }),
    {
      name: 'taut/measure/max-params',
      rules: { 'max-params': ['error', { max: 3 }] },
    }
  )
})

await test('a convention is the rule on, with its options', () => {
  assert.deepEqual(
    buildDecisionConfig({
      kind: 'convention',
      options: ['single', { avoidEscape: true }],
      rule: '@stylistic/quotes',
    }),
    {
      name: 'taut/convention/@stylistic/quotes',
      rules: {
        '@stylistic/quotes': ['error', 'single', { avoidEscape: true }],
      },
    }
  )
})

await test('a hand-over turns its rule off, within its scope', () => {
  assert.deepEqual(
    buildDecisionConfig({
      by: '@typescript-eslint/switch-exhaustiveness-check',
      decided: '2026-11-15',
      files: ['**/*.ts'],
      kind: 'handover',
      reason: 'the TypeScript rule owns the default case',
      rule: 'default-case',
    }),
    {
      files: ['**/*.ts'],
      name: 'taut/handover/default-case',
      rules: { 'default-case': 'off' },
    }
  )
})
