import assert from 'node:assert/strict'
import { test } from 'node:test'

import { compareRules } from './function.ts'

await test('equal entries in different spellings are no difference', () => {
  assert.deepEqual(
    compareRules(
      { a: 'error', b: ['warn', { max: 3 }], c: 'off' },
      { a: 2, b: [1, { max: 3 }] }
    ),
    []
  )
})

await test('a rule off with options equals a rule left out', () => {
  assert.deepEqual(compareRules({ a: ['off', { max: 3 }] }, {}), [])
})

await test('reports each differing rule, sorted, with both entries', () => {
  assert.deepEqual(
    compareRules(
      { a: 'error', b: ['error', { max: 3 }], c: 'error' },
      { a: 'off', b: ['error', { max: 4 }], c: 'error' }
    ),
    [
      { actual: 'off', expected: 'error', rule: 'a' },
      {
        actual: ['error', { max: 4 }],
        expected: ['error', { max: 3 }],
        rule: 'b',
      },
    ]
  )
})

await test('reports a rule only one side has on', () => {
  assert.deepEqual(compareRules({}, { a: 'warn' }), [
    { actual: 'warn', expected: 'off', rule: 'a' },
  ])
})
