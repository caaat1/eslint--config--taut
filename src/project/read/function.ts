import { pathToFileURL } from 'node:url'

import { projectExport } from '../export/const.ts'
import type { Project } from '../type.ts'

function isProject(value: unknown): value is Project {
  return (
    typeof value === 'object' &&
    value !== null &&
    'config' in value &&
    Array.isArray(value.config) &&
    'decision' in value &&
    Array.isArray(value.decision) &&
    'layer' in value &&
    Array.isArray(value.layer)
  )
}

function readExport(loaded: unknown): Project | undefined {
  if (
    typeof loaded !== 'object' ||
    loaded === null ||
    !(projectExport in loaded)
  ) {
    return undefined
  }
  if (isProject(loaded[projectExport])) {
    return loaded[projectExport]
  }
  return undefined
}

export async function readProject(configFile: string): Promise<Project> {
  const loaded: unknown = await import(pathToFileURL(configFile).href)
  const found = readExport(loaded)
  if (found === undefined) {
    throw new Error(
      `${configFile} exports no \`${projectExport}\` built by buildProject`
    )
  }
  return found
}
