import { ESLint } from 'eslint'

import { checkDecision } from '../../decision/check/function.ts'
import { listProjectFile } from '../file/list/function.ts'
import { readProject } from '../read/function.ts'

import type { ProjectCheck } from './type.ts'

export async function checkProject(root: string): Promise<ProjectCheck> {
  const eslint = new ESLint({ cwd: root })
  const configFile = await eslint.findConfigFile()
  if (configFile === undefined) {
    throw new Error(`${root} has no ESLint config file`)
  }
  const project = await readProject(configFile)
  const files = await listProjectFile(eslint, root)
  const check = await checkDecision({
    actual: { cwd: root },
    baseline: project.baseline,
    cwd: root,
    decisions: project.decision,
    files,
  })
  return { check, configFile, files }
}
