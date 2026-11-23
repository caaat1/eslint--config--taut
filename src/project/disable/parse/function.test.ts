import assert from 'node:assert/strict'
import { test } from 'node:test'

import { parseProjectDisable } from './function.ts'

await test('a next-line disable gives its rules and its reason', () => {
  assert.deepEqual(
    parseProjectDisable(
      ' eslint-disable-next-line no-console, no-alert -- why'
    ),
    { reason: 'why', rule: ['no-console', 'no-alert'] }
  )
})

await test('a reason over several lines is joined into one', () => {
  assert.deepEqual(
    parseProjectDisable(
      ' eslint-disable-next-line no-console --\n  one\n  two '
    ),
    { reason: 'one two', rule: ['no-console'] }
  )
})

await test('a disable without a reason gives an empty one', () => {
  assert.deepEqual(
    parseProjectDisable(' eslint-disable-next-line no-console'),
    {
      reason: '',
      rule: ['no-console'],
    }
  )
})

await test('other directives and plain comments give nothing', () => {
  assert.equal(
    parseProjectDisable(' eslint-disable no-console -- x'),
    undefined
  )
  assert.equal(parseProjectDisable(' a note about eslint'), undefined)
})
