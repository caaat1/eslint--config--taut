import assert from 'node:assert/strict'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import { checkProject } from './function.ts'

const { href: indexUrl } = new URL('../../index.ts', import.meta.url)

const head =
  `import { buildProject, pluginEslintCommentsLayer } from '${indexUrl}'\n` +
  'export const taut = buildProject({\n' +
  '  layer: [pluginEslintCommentsLayer],\n' +
  '  decision: [{\n' +
  "    decided: '2026-11-15',\n" +
  "    entry: ['error', { allowWholeFile: true }],\n" +
  "    files: ['tool/**'],\n" +
  "    kind: 'relaxation',\n" +
  "    lesson: 'a tool file is one unit',\n" +
  "    reason: 'tool scripts disable for the whole file',\n" +
  "    rule: '@eslint-community/eslint-comments/disable-enable-pair',\n" +
  '  }],\n' +
  '})\n'

async function makeProject(config: string): Promise<string> {
  const root = await mkdtemp(path.join(tmpdir(), 'taut-project-'))
  await mkdir(path.join(root, 'src'))
  await mkdir(path.join(root, 'tool'))
  await Promise.all([
    writeFile(path.join(root, 'eslint.config.mjs'), config),
    writeFile(path.join(root, 'src/a.js'), 'export const a = 1\n'),
    writeFile(path.join(root, 'tool/b.js'), 'export const b = 1\n'),
  ])
  return root
}

await test('a project exporting its built config passes', async () => {
  const root = await makeProject(`${head}export default taut.config\n`)
  const { check, files } = await checkProject(root)
  assert.deepEqual(check, { stale: [], undecided: [], unowned: [] })
  assert.deepEqual(files, ['eslint.config.mjs', 'src/a.js', 'tool/b.js'])
})

await test('a config without the named export is refused', async () => {
  const root = await makeProject('export default []\n')
  await assert.rejects(checkProject(root), /exports no `taut`/v)
})

await test('a relaxation the code has outgrown is found', async () => {
  const root = await makeProject(`${head}export default taut.config\n`)
  const before = await checkProject(root)
  assert.deepEqual(
    before.outgrown.map(({ files }) => files),
    [['tool/**']]
  )
  await writeFile(
    path.join(root, 'tool/b.js'),
    '/* eslint-disable no-console -- x */\nconsole.log(1)\n'
  )
  const after = await checkProject(root)
  assert.deepEqual(after.outgrown, [])
})
