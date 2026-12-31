import assert from 'node:assert/strict'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import { checkProject } from './function.ts'

const { href: buildUrl } = new URL('../build/function.ts', import.meta.url)
const { href: layerUrl } = new URL(
  '../../(plugin)/eslintComments/layer/const.ts',
  import.meta.url
)
const { href: markdownUrl } = new URL(
  '../../(plugin)/markdown/layer/const.ts',
  import.meta.url
)

const head =
  `import { buildProject } from '${buildUrl}'\n` +
  `import { pluginEslintCommentsLayer } from '${layerUrl}'\n` +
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

async function makeProject(
  config: string,
  configName = 'eslint.config.mjs'
): Promise<string> {
  const root = await mkdtemp(path.join(tmpdir(), 'taut-project-'))
  await mkdir(path.join(root, 'src'))
  await mkdir(path.join(root, 'tool'))
  await Promise.all([
    writeFile(path.join(root, configName), config),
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

await test('a rule changed past the built config is undecided', async () => {
  const root = await makeProject(
    `${head}export default [\n` +
      '  ...taut.config,\n' +
      "  { rules: { 'no-console': 'error' } },\n" +
      ']\n'
  )
  const { check } = await checkProject(root)
  assert.deepEqual(
    check.undecided.map(({ difference, file }) => [file, difference.rule]),
    [
      ['eslint.config.mjs', 'no-console'],
      ['src/a.js', 'no-console'],
      ['tool/b.js', 'no-console'],
    ]
  )
})

await test('only the project’s own decisions can be stale', async () => {
  const root = await makeProject(
    `import { buildProject } from '${buildUrl}'\n` +
      `import { pluginEslintCommentsLayer } from '${layerUrl}'\n` +
      `import { pluginMarkdownLayer } from '${markdownUrl}'\n` +
      'export const taut = buildProject({\n' +
      '  layer: [pluginEslintCommentsLayer, pluginMarkdownLayer],\n' +
      '  decision: [{\n' +
      "    decided: '2026-11-23',\n" +
      "    entry: ['error', { allowWholeFile: true }],\n" +
      "    files: ['docs/**'],\n" +
      "    kind: 'relaxation',\n" +
      "    lesson: 'a doc file is one unit',\n" +
      "    reason: 'docs disable for the whole file',\n" +
      "    rule: '@eslint-community/eslint-comments/disable-enable-pair',\n" +
      '  }],\n' +
      '})\n' +
      'export default taut.config\n'
  )
  const { check } = await checkProject(root)
  assert.deepEqual(
    check.stale.map(({ files, rule }) => [rule, files]),
    [['@eslint-community/eslint-comments/disable-enable-pair', ['docs/**']]]
  )
})

await test('a TypeScript config loads with no flag set by the caller', async () => {
  const root = await makeProject(
    `${head}const config: unknown[] = [...taut.config]\nexport default config\n`,
    'eslint.config.ts'
  )
  const { check, configFile } = await checkProject(root)
  assert.deepEqual(check, { stale: [], undecided: [], unowned: [] })
  assert.equal(path.basename(configFile), 'eslint.config.ts')
})

await test('an ignored folder is left unread, its own ESLint config too', async () => {
  const root = await makeProject(
    `${head}export default [{ ignores: ['vendor/'] }, ...taut.config]\n`
  )
  const vendor = path.join(root, 'vendor/tool')
  await mkdir(vendor, { recursive: true })
  await Promise.all([
    writeFile(
      path.join(vendor, 'eslint.config.mjs'),
      "import 'taut-missing-package'\nexport default []\n"
    ),
    writeFile(path.join(vendor, 'c.js'), 'export const c = 1\n'),
  ])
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

await test('a stale record is not called outgrown too', async () => {
  const root = await makeProject(
    `${head.replace('tool/**', 'gone/**')}export default taut.config\n`
  )
  const { check, outgrown } = await checkProject(root)
  assert.equal(check.stale.length, 1)
  assert.deepEqual(outgrown, [])
})
