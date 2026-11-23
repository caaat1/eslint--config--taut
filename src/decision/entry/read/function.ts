import type { Linter } from 'eslint'

import type { Decision } from '../../type.ts'

export function readDecisionEntry(decision: Decision): Linter.RuleEntry {
  if (decision.kind === 'handover') {
    return 'off'
  }
  if ('entry' in decision) {
    return decision.entry
  }
  return ['error', ...decision.options]
}
