import type { Linter } from 'eslint'

import type { RuleEntry } from '../type.ts'

export function splitRuleEntry(
  entry: RuleEntry
): readonly [Linter.RuleSeverity, ...unknown[]] {
  if (typeof entry === 'object') {
    return entry
  }
  return [entry]
}
