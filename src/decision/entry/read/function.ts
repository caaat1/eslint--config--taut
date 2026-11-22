import type { Linter } from 'eslint'

import type { Decision } from '../../type.ts'

export function readDecisionEntry(decision: Decision): Linter.RuleEntry {
  if (decision.kind === 'handover') {
    return 'off'
  }
  return 'entry' in decision ? decision.entry : ['error', ...decision.options]
}
