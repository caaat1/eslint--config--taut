import assert from 'node:assert/strict'
import { test } from 'node:test'

import packageJson from '../../package.json' with { type: 'json' }

const gitInstallTrigger = new Set([
  'build',
  'install',
  'postinstall',
  'preinstall',
  'prepack',
  'prepare',
])

await test('no script makes npm install this package twice from git', () => {
  assert.deepEqual(
    Object.keys(packageJson.scripts).filter((name) =>
      gitInstallTrigger.has(name)
    ),
    []
  )
})
