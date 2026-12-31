import { pathToFileURL } from 'node:url'

import type { Linter } from 'eslint'

import { isObject } from '../../object/is/function.ts'
import { projectExport } from '../export/const.ts'
import type { Project } from '../type.ts'

import type { ProjectRead } from './type.ts'

function isProject(value: unknown): value is Project {
  return (
    isObject(value) &&
    'config' in value &&
    Array.isArray(value.config) &&
    'decision' in value &&
    Array.isArray(value.decision) &&
    'layer' in value &&
    Array.isArray(value.layer)
  )
}

function isConfig(value: unknown): value is Linter.Config {
  return isObject(value)
}

async function readConfig(loaded: unknown): Promise<Linter.Config[]> {
  if (!isObject(loaded)) {
    return []
  }
  const found: unknown = await Reflect.get(loaded, 'default')
  return [found].flat(Infinity).filter((each) => isConfig(each))
}

function readExport(loaded: unknown): Project | undefined {
  if (!isObject(loaded)) {
    return undefined
  }
  const found: unknown = Reflect.get(loaded, projectExport)
  if (isProject(found)) {
    return found
  }
  return undefined
}

export async function readProject(configFile: string): Promise<ProjectRead> {
  const loaded: unknown = await import(pathToFileURL(configFile).href)
  const found = readExport(loaded)
  if (found === undefined) {
    throw new Error(
      `${configFile} exports no \`${projectExport}\` built by buildProject`
    )
  }
  return { config: await readConfig(loaded), project: found }
}
