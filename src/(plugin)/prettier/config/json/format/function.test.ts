import assert from 'node:assert/strict'
import { test } from 'node:test'

import shipped from '../../../../../../dist/prettier.json' with { type: 'json' }
import packageJson from '../../../../../../package.json' with { type: 'json' }

import { formatPluginPrettierConfigJson } from './function.ts'

await test('the shipped JSON holds the config, as the build writes it', () => {
  assert.deepEqual(shipped, JSON.parse(formatPluginPrettierConfigJson()))
})

await test('the package exports the shipped JSON at ./prettier.json', () => {
  assert.equal(packageJson.exports['./prettier.json'], './dist/prettier.json')
})
