import type { Linter } from 'eslint'

import { buildDecisionConfig } from '../../../decision/config/build/function.ts'
import { buildLayer } from '../../../layer/build/function.ts'
import type { ProjectBuildSubject } from '../../build/subject/type.ts'

export function buildProjectConfig({
  decision,
  layer,
}: ProjectBuildSubject): Linter.Config[] {
  return [
    ...layer.flatMap((each) => buildLayer(each)),
    ...decision.map((record) => buildDecisionConfig(record)),
  ]
}
