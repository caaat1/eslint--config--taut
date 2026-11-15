import { pathToFileURL } from 'node:url'

import { projectExport } from '../export/const.ts'
import type { Project } from '../type.ts'

function isProject(value: unknown): value is Project {
  return (
    typeof value === 'object' &&
    value !== null &&
    'baseline' in value &&
    Array.isArray(value.baseline) &&
    'config' in value &&
    Array.isArray(value.config) &&
    'decision' in value &&
    Array.isArray(value.decision)
  )
}

export async function readProject(configFile: string): Promise<Project> {
  const loaded: unknown = await import(pathToFileURL(configFile).href)
  const found =
    typeof loaded === 'object' && loaded !== null && projectExport in loaded
      ? loaded[projectExport]
      : undefined
  if (!isProject(found)) {
    throw new Error(
      `${configFile} exports no \`${projectExport}\` built by buildProject`
    )
  }
  return found
}
