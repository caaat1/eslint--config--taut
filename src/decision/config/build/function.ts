import type { Linter } from 'eslint'

import type { Decision } from '../../type.ts'

function readEntry(decision: Decision): Linter.RuleEntry {
  if (decision.kind === 'handover') {
    return 'off'
  }
  return 'entry' in decision ? decision.entry : ['error', ...decision.options]
}

export function buildDecisionConfig(decision: Decision): Linter.Config {
  return {
    ...(decision.files === undefined ? {} : { files: [...decision.files] }),
    name: `taut/${decision.kind}/${decision.rule}`,
    rules: { [decision.rule]: readEntry(decision) },
  }
}
