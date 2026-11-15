import { isDeepStrictEqual } from 'node:util'

import type { Linter } from 'eslint'

import type { RulesDifference } from '../difference/type.ts'

const severities = { error: 2, off: 0, warn: 1 } as const

function normalize(entry: Linter.RuleEntry | undefined): readonly unknown[] {
  if (entry === undefined) {
    return [0]
  }
  const [level, ...options] = Array.isArray(entry) ? entry : [entry]
  const severity = typeof level === 'string' ? severities[level] : level
  return severity === 0 ? [0] : [severity, ...options]
}

export function compareRules(
  expected: Linter.RulesRecord,
  actual: Linter.RulesRecord
): RulesDifference[] {
  const ids = new Set([...Object.keys(expected), ...Object.keys(actual)])
  return [...ids]
    .toSorted((left, right) => left.localeCompare(right))
    .flatMap((rule) => {
      const want = expected[rule] ?? 'off'
      const have = actual[rule] ?? 'off'
      return isDeepStrictEqual(normalize(want), normalize(have))
        ? []
        : [{ actual: have, expected: want, rule }]
    })
}
