import path from 'node:path'

import { ESLint } from 'eslint'

import { projectEslintFlag } from '../../eslint/flag/const.ts'

function toProjectPath(root: string, filePath: string): string {
  return path.relative(root, filePath).split(path.sep).join('/')
}

export async function listProjectFile(root: string): Promise<string[]> {
  const eslint = new ESLint({
    cwd: root,
    errorOnUnmatchedPattern: false,
    flags: [...projectEslintFlag],
    ruleFilter: (): boolean => false,
  })
  const resultList = await eslint.lintFiles(['.'])
  return resultList
    .map(({ filePath }) => toProjectPath(root, filePath))
    .toSorted((left, right) => left.localeCompare(right))
}
