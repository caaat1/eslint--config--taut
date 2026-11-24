import assert from 'node:assert/strict'
import { test } from 'node:test'

import { compareRules } from './function.ts'

await test('equal entries in different spellings are no difference', () => {
  assert.deepEqual(
    compareRules(
      { curly: 'error', 'max-depth': ['warn', { max: 3 }], yoda: 'off' },
      { curly: 2, 'max-depth': [1, { max: 3 }] }
    ),
    []
  )
})

await test('a rule off with options equals a rule left out', () => {
  assert.deepEqual(compareRules({ 'max-depth': ['off', { max: 3 }] }, {}), [])
})

await test('reports each differing rule, sorted, with both entries', () => {
  assert.deepEqual(
    compareRules(
      { curly: 'error', 'max-depth': ['error', { max: 3 }], yoda: 'error' },
      { curly: 'off', 'max-depth': ['error', { max: 4 }], yoda: 'error' }
    ),
    [
      { actual: 'off', expected: 'error', rule: 'curly' },
      {
        actual: ['error', { max: 4 }],
        expected: ['error', { max: 3 }],
        rule: 'max-depth',
      },
    ]
  )
})

await test('reports a rule only one side has on', () => {
  assert.deepEqual(compareRules({}, { curly: 'warn' }), [
    { actual: 'warn', expected: 'off', rule: 'curly' },
  ])
})
