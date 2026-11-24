import assert from 'node:assert/strict'
import { test } from 'node:test'

import { listLayerRule } from './function.ts'

await test('a layer’s rules are its baseline’s plus those its settings bring', () => {
  assert.deepEqual(
    listLayerRule({
      baseline: [{ rules: { eqeqeq: 'error' } }, { rules: { curly: 'error' } }],
      decision: [
        { kind: 'convention', options: ['never'], rule: 'yoda' },
        {
          decided: '2026-11-15',
          entry: 'off',
          kind: 'relaxation',
          lesson: 'x',
          reason: 'y',
          rule: 'curly',
        },
        {
          decided: '2026-11-15',
          entry: 'error',
          kind: 'tightening',
          lesson: 'x',
          reason: 'y',
          rule: 'old',
        },
      ],
    }),
    ['curly', 'eqeqeq', 'yoda']
  )
})
