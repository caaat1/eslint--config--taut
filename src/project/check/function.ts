import {
  type ProjectCheck,
  checkProject as checkDecisionProject,
} from 'eslint-decision'

import { projectExport } from '../export/const.ts'

export async function checkProject(root: string): Promise<ProjectCheck> {
  return await checkDecisionProject(root, projectExport)
}
