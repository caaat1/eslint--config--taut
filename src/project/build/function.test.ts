import assert from 'node:assert/strict'
import { test } from 'node:test'

import type { DecisionMeasure } from '../../(decision)/measure/type.ts'

import { buildProject } from './function.ts'

function measure(rule: string): DecisionMeasure {
  return {
    decided: '2026-11-15',
    kind: 'measure',
    options: [{ max: 3 }],
    reason: "ESLint's default",
    rule,
  }
}

await test('layer by layer, each baseline then its records, the project’s last', () => {
  const first = { name: 'first', rules: { 'max-params': 'error' } } as const
  const second = { name: 'second', rules: { 'max-depth': 'error' } } as const
  const layered = measure('max-params')
  const own = measure('max-depth')
  const project = buildProject({
    decision: [own],
    layer: [
      { baseline: [first], decision: [layered] },
      { baseline: [second], decision: [] },
    ],
  })
  assert.deepEqual(project.decision, [own])
  assert.deepEqual(
    project.config.map(({ name }) => name),
    ['first', 'taut/measure/max-params', 'second', 'taut/measure/max-depth']
  )
})
