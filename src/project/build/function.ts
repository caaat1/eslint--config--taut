import { buildDecisionConfig } from '../../decision/config/build/function.ts'
import type { Project } from '../type.ts'

import type { ProjectBuildSubject } from './subject/type.ts'

export function buildProject({
  decision,
  layer,
}: ProjectBuildSubject): Project {
  const baseline = layer.flatMap((each) => each.baseline)
  const decided = [...layer.flatMap((each) => each.decision), ...decision]
  return {
    baseline,
    config: [...baseline, ...decided.map(buildDecisionConfig)],
    decision: decided,
  }
}
