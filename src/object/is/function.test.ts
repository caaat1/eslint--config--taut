import assert from 'node:assert/strict'
import { test } from 'node:test'

import { isObject } from './function.ts'

await test('objects, arrays, functions and modules are objects', async () => {
  const module: unknown = await import('./function.ts')
  const values: unknown[] = [{}, [], Math.max, Object.create(null), module]
  assert.deepEqual(
    values.filter((value) => !isObject(value)),
    []
  )
})

await test('null, undefined and the primitives are not', () => {
  const values: unknown[] = [
    JSON.parse('null'),
    undefined,
    0,
    0n,
    '',
    false,
    Symbol('probe'),
  ]
  assert.deepEqual(
    values.filter((value) => isObject(value)),
    []
  )
})
