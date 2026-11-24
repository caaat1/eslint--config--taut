import { readdir } from 'node:fs/promises'
import path from 'node:path'

import type { ESLint } from 'eslint'

async function walk(root: string, directory: string): Promise<string[]> {
  const skipped = new Set(['.git', 'node_modules'])
  const entries = await readdir(path.join(root, directory), {
    withFileTypes: true,
  })
  const nested = await Promise.all(
    entries
      .filter((entry) => !skipped.has(entry.name))
      .map(async (entry) => {
        const relative = path.posix.join(directory, entry.name)
        if (entry.isDirectory()) {
          return await walk(root, relative)
        }
        return [relative]
      })
  )
  return nested.flat()
}

export async function listProjectFile(
  eslint: ESLint,
  root: string
): Promise<string[]> {
  const files = await walk(root, '')
  const checked = await Promise.all(
    files.map(async (file) => ({
      file,
      isIgnored: await eslint.isPathIgnored(path.join(root, file)),
    }))
  )
  return checked
    .filter(({ isIgnored }) => !isIgnored)
    .map(({ file }) => file)
    .toSorted((left, right) => left.localeCompare(right))
}
