import assert from 'node:assert/strict'
import { test } from 'node:test'

import type { RulesDifference } from '../../../rules/difference/type.ts'

import { formatProjectCheck } from './function.ts'

test('a clean check says so', () => {
  assert.equal(
    formatProjectCheck({
      check: { stale: [], undecided: [] },
      configFile: 'eslint.config.mjs',
      files: ['a.js'],
    }),
    'taut-check: eslint.config.mjs, 1 file(s) checked\n' +
      'every change is decided, no record is stale\n'
  )
})

test('undecided changes group by rule and change, stale records follow', () => {
  const difference: RulesDifference = {
    actual: 'error',
    expected: 'off',
    rule: 'no-console',
  }
  assert.equal(
    formatProjectCheck({
      check: {
        stale: [
          {
            decided: '2026-11-15',
            entry: 'off',
            files: ['bin/**'],
            kind: 'relaxation',
            lesson: 'x',
            reason: 'y',
            rule: 'no-alert',
          },
        ],
        undecided: [
          { difference, file: 'a.js' },
          { difference, file: 'b.js' },
        ],
      },
      configFile: 'eslint.config.mjs',
      files: ['a.js', 'b.js'],
    }),
    'taut-check: eslint.config.mjs, 2 file(s) checked\n' +
      'undecided:\n' +
      '  no-console: expected "off", found "error" in 2 file(s): a.js, b.js\n' +
      'stale:\n' +
      '  relaxation of no-alert (bin/**): changes nothing\n'
  )
})
