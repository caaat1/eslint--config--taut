import type { Linter } from 'eslint'

import type { Decision } from '../../type.ts'

export function buildDecisionConfig(decision: Decision): Linter.Config {
  const entry: Linter.RuleEntry =
    'entry' in decision ? decision.entry : ['error', ...decision.options]
  return {
    ...(decision.files === undefined ? {} : { files: [...decision.files] }),
    name: `taut/${decision.kind}/${decision.rule}`,
    rules: { [decision.rule]: entry },
  }
}
