import type { Linter } from 'eslint'

import { buildDecisionConfig } from '../../decision/config/build/function.ts'
import type { Decision } from '../../decision/type.ts'

export function buildLayer(
  baseline: readonly Linter.Config[],
  decisions: readonly Decision[]
): Linter.Config[] {
  return [...baseline, ...decisions.map(buildDecisionConfig)]
}
