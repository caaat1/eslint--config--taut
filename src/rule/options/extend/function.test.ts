import assert from 'node:assert/strict'
import { test } from 'node:test'

import { extendRuleEntry } from '../../entry/extend/function.ts'

import { extendRuleOptions } from './function.ts'

await test('extra options merge into the last options object', () => {
  assert.deepEqual(
    extendRuleOptions([{ kept: 1 }, { merged: 2 }], { added: 3 }),
    [{ kept: 1 }, { added: 3, merged: 2 }]
  )
})

await test('extra options follow a string option as an object of their own', () => {
  assert.deepEqual(extendRuleOptions(['always'], { added: 3 }), [
    'always',
    { added: 3 },
  ])
})

await test('no extra options leave the options as they are', () => {
  assert.deepEqual(extendRuleOptions(['always'], {}), ['always'])
})

await test('a bare severity becomes an entry with the extra options', () => {
  assert.deepEqual(extendRuleEntry('error', { allow: [] }), [
    'error',
    { allow: [] },
  ])
})
