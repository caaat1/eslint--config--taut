import type { Linter } from 'eslint'
import { type ProjectBuildSubject, buildProject } from 'eslint-decision'

export function buildProjectConfig(
  subject: ProjectBuildSubject
): Linter.Config[] {
  return [...buildProject(subject).config]
}
