import assert from 'node:assert/strict'
import { test } from 'node:test'

import { judgeDecisionConvention } from './function.ts'

await test('options equal to the defaults depart nowhere', () => {
  assert.deepEqual(
    judgeDecisionConvention({
      defaults: ['always', { count: 1, exact: false }],
      options: ['always', { count: 1, exact: false }],
    }),
    { departed: [], unjudged: [] }
  )
})

await test('an option left at its default is no departure', () => {
  assert.deepEqual(
    judgeDecisionConvention({
      defaults: [{ count: 1, exact: false }],
      options: [{ exact: false }],
    }),
    { departed: [], unjudged: [] }
  )
})

await test('each differing leaf is a departure, by its path', () => {
  assert.deepEqual(
    judgeDecisionConvention({
      defaults: ['always', { count: 1, exact: false }],
      options: ['never', { count: 1, exact: true }],
    }),
    { departed: ['[0]', '[1].exact'], unjudged: [] }
  )
})

await test('a leaf without a default is unjudged', () => {
  assert.deepEqual(
    judgeDecisionConvention({
      defaults: ['always'],
      options: ['always', { exact: true }],
    }),
    { departed: [], unjudged: ['[1]'] }
  )
})

await test('a key the default object lacks is unjudged', () => {
  assert.deepEqual(
    judgeDecisionConvention({
      defaults: [{ count: 1 }],
      options: [{ count: 1, exact: true }],
    }),
    { departed: [], unjudged: ['[0].exact'] }
  )
})

await test('a default stated as undefined is known', () => {
  assert.deepEqual(
    judgeDecisionConvention({
      defaults: [{ flag: undefined }],
      options: [{ flag: 'v' }],
    }),
    { departed: ['[0].flag'], unjudged: [] }
  )
})

await test('an object option against a default of another shape is unjudged', () => {
  assert.deepEqual(
    judgeDecisionConvention({
      defaults: ['above'],
      options: [{ position: 'above' }],
    }),
    { departed: [], unjudged: ['[0]'] }
  )
})

await test('arrays compare whole', () => {
  assert.deepEqual(
    judgeDecisionConvention({
      defaults: [{ allows: ['dotAll', 'ss1'] }],
      options: [{ allows: ['dotAll'] }],
    }),
    { departed: ['[0].allows'], unjudged: [] }
  )
})
