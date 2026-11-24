import type { Linter } from 'eslint'

import { buildDecisionConfig } from '../../decision/config/build/function.ts'
import type { Layer } from '../type.ts'

export function buildLayer({ baseline, decision }: Layer): Linter.Config[] {
  return [...baseline, ...decision.map((record) => buildDecisionConfig(record))]
}
