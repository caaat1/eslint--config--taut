import assert from 'node:assert/strict'
import { test } from 'node:test'

import type { RulesDifference } from '../../../rules/difference/type.ts'

import { formatProjectCheck } from './function.ts'

await test('a clean check says so', () => {
  assert.equal(
    formatProjectCheck({
      check: { stale: [], undecided: [], unowned: [] },
      configFile: 'eslint.config.mjs',
      files: ['a.js'],
      outgrown: [],
    }),
    'taut-check: eslint.config.mjs, 1 file(s) checked\n' +
      'every change is decided, no record is stale or outgrown\n'
  )
})

await test('undecided changes group by rule and change, stale records follow', () => {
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
        unowned: [],
      },
      configFile: 'eslint.config.mjs',
      files: ['a.js', 'b.js'],
      outgrown: [],
    }),
    'taut-check: eslint.config.mjs, 2 file(s) checked\n' +
      'undecided:\n' +
      '  no-console: expected "off", found "error" in 2 file(s): a.js, b.js\n' +
      'stale:\n' +
      '  relaxation of no-alert (bin/**): changes nothing\n'
  )
})

await test('an unowned hand-over names its owner and the files', () => {
  const decision = {
    by: 'no-alert',
    decided: '2026-11-16',
    kind: 'handover',
    reason: 'one owner per concern',
    rule: 'no-console',
  } as const
  assert.equal(
    formatProjectCheck({
      check: {
        stale: [],
        undecided: [],
        unowned: [
          { decision, file: 'a.js' },
          { decision, file: 'b.js' },
        ],
      },
      configFile: 'eslint.config.mjs',
      files: ['a.js', 'b.js'],
      outgrown: [],
    }),
    'taut-check: eslint.config.mjs, 2 file(s) checked\n' +
      'unowned:\n' +
      '  no-console is handed over to no-alert, which is off in 2 file(s): ' +
      'a.js, b.js\n'
  )
})

await test('an outgrown relaxation is named with its files', () => {
  assert.equal(
    formatProjectCheck({
      check: { stale: [], undecided: [], unowned: [] },
      configFile: 'eslint.config.mjs',
      files: ['a.js'],
      outgrown: [
        {
          decided: '2026-12-31',
          entry: 'off',
          files: ['a.js'],
          kind: 'relaxation',
          lesson: 'x',
          reason: 'y',
          rule: 'no-alert',
        },
      ],
    }),
    'taut-check: eslint.config.mjs, 1 file(s) checked\n' +
      'outgrown:\n' +
      '  relaxation of no-alert (a.js): the code no longer needs it\n'
  )
})
