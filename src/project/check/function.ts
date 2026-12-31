import { ESLint } from 'eslint'

import { checkDecision } from '../../decision/check/function.ts'
import { projectEslintFlag } from '../eslint/flag/const.ts'
import { listProjectFile } from '../file/list/function.ts'
import { listProjectOutgrown } from '../outgrown/list/function.ts'
import { readProject } from '../read/function.ts'

import type { ProjectCheck } from './type.ts'

export async function checkProject(root: string): Promise<ProjectCheck> {
  const eslint = new ESLint({ cwd: root, flags: [...projectEslintFlag] })
  const configFile = await eslint.findConfigFile()
  if (configFile === undefined) {
    throw new Error(`${root} has no ESLint config file`)
  }
  const { config, project } = await readProject(configFile)
  const files = await listProjectFile(root)
  const check = await checkDecision({
    actual: { cwd: root, flags: [...projectEslintFlag] },
    cwd: root,
    decision: project.decision,
    files,
    layer: project.layer,
  })
  const stale = check.stale.filter((decision) =>
    project.decision.includes(decision)
  )
  const outgrown = await listProjectOutgrown({
    config,
    cwd: root,
    decision: project.decision.filter((decision) => !stale.includes(decision)),
    files,
  })
  return { check: { ...check, stale }, configFile, files, outgrown }
}
