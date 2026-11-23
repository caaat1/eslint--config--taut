import assert from 'node:assert/strict'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import { formatProjectDisable } from '../format/function.ts'

import { listProjectDisable } from './function.ts'

const source =
  '// eslint-disable-next-line no-console -- the CLI reports\n' +
  'console.log(1)\n' +
  "const text = '// eslint-disable-next-line no-alert -- in a string'\n" +
  '/* eslint-disable-next-line no-console, no-alert --\n' +
  '   reported, then\n' +
  '   confirmed */\n' +
  'console.log(text)\n'

await test('lists every next-line disable a parser finds, strings aside', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'taut-disable-'))
  await mkdir(path.join(cwd, 'src'))
  await Promise.all([
    writeFile(path.join(cwd, 'eslint.config.mjs'), 'export default [{}]\n'),
    writeFile(path.join(cwd, 'src/a.js'), source),
  ])
  const list = await listProjectDisable({ cwd, files: ['src/a.js'] })
  assert.deepEqual(list, [
    {
      file: 'src/a.js',
      line: 1,
      reason: 'the CLI reports',
      rule: ['no-console'],
    },
    {
      file: 'src/a.js',
      line: 4,
      reason: 'reported, then confirmed',
      rule: ['no-console', 'no-alert'],
    },
  ])
  assert.equal(
    formatProjectDisable(list),
    'inline disables: 2\n' +
      '  no-alert (1):\n' +
      '    src/a.js:4 reported, then confirmed\n' +
      '  no-console (2):\n' +
      '    src/a.js:1 the CLI reports\n' +
      '    src/a.js:4 reported, then confirmed\n'
  )
})
