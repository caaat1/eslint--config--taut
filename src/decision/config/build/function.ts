import type { Linter } from 'eslint'

import { readDecisionEntry } from '../../entry/read/function.ts'
import type { Decision } from '../../type.ts'

export function buildDecisionConfig(decision: Decision): Linter.Config {
  return {
    ...(decision.files === undefined ? {} : { files: [...decision.files] }),
    name: `taut/${decision.kind}/${decision.rule}`,
    rules: { [decision.rule]: readDecisionEntry(decision) },
  }
}
