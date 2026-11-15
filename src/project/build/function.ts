import { buildProjectConfig } from '../config/build/function.ts'
import type { Project } from '../type.ts'

import type { ProjectBuildSubject } from './subject/type.ts'

export function buildProject(subject: ProjectBuildSubject): Project {
  return {
    config: buildProjectConfig(subject),
    decision: subject.decision,
    layer: subject.layer,
  }
}
