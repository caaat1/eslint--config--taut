import assert from 'node:assert/strict'
import { test } from 'node:test'

import { extendRuleEntry } from '../../entry/extend/function.ts'

import { extendRuleOptions } from './function.ts'

await test('extra options merge into the last options object', () => {
  assert.deepEqual(extendRuleOptions([{ a: 1 }, { b: 2 }], { c: 3 }), [
    { a: 1 },
    { b: 2, c: 3 },
  ])
})

await test('extra options follow a string option as an object of their own', () => {
  assert.deepEqual(extendRuleOptions(['always'], { c: 3 }), [
    'always',
    { c: 3 },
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
