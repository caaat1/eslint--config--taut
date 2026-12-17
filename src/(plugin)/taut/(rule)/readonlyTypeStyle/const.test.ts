import assert from 'node:assert/strict'
import { test } from 'node:test'

import { meta, parseForESLint } from '@typescript-eslint/parser'
import { Linter } from 'eslint'

import { pluginTaut } from '../../const.ts'
import { pluginTautNamespace } from '../../namespace/const.ts'

import type { PluginTautRuleReadonlyTypeStyleOption } from './option/type.ts'

const rule = `${pluginTautNamespace}/readonly-type-style`

function buildConfig(entry: Linter.RuleEntry): Linter.Config[] {
  return [
    {
      files: ['**/*.ts'],
      languageOptions: { parser: { meta, parseForESLint } },
      plugins: { [pluginTautNamespace]: pluginTaut },
      rules: { [rule]: entry },
    },
  ]
}

function fix(
  text: string,
  entry: Linter.RuleEntry<[PluginTautRuleReadonlyTypeStyleOption]> = 'error'
): Readonly<{ messageCount: number; output: string }> {
  const config = buildConfig(entry)
  const linter = new Linter({ configType: 'flat' })
  return {
    messageCount: linter.verify(text, config, { filename: 'probe.ts' }).length,
    output: linter.verifyAndFix(text, config, { filename: 'probe.ts' }).output,
  }
}

const wrapInput = [
  'export type A = { readonly a: string; readonly b?: number }',
  'export type B = Readonly<{ readonly a: string; b: number }>',
  'export type C = { readonly [K in "a"]: string }',
  'export type D = Readonly<{ +readonly [K in "a"]: string }>',
  'export type E = { readonly a: string; get g(): string }',
  'export type F = { readonly a: string; b: number }',
  'export type G = { a: string }',
  'export interface H { readonly a: string }',
  'export type I = Readonly<{ a: string }>',
].join('\n')

await test('wrap, the default, wraps a type marked member by member', () => {
  assert.deepEqual(fix(wrapInput), {
    messageCount: 5,
    output: [
      'export type A = Readonly<{ a: string; b?: number }>',
      'export type B = Readonly<{ a: string; b: number }>',
      'export type C = Readonly<{ [K in "a"]: string }>',
      'export type D = Readonly<{ [K in "a"]: string }>',
      'export type E = Readonly<{ a: string; get g(): string }>',
      'export type F = { readonly a: string; b: number }',
      'export type G = { a: string }',
      'export interface H { readonly a: string }',
      'export type I = Readonly<{ a: string }>',
    ].join('\n'),
  })
})

await test('keyword unwraps a type and marks its members', () => {
  assert.deepEqual(
    fix(
      [
        'export type A = Readonly<{ a: string; readonly b: number }>',
        'export type B = Readonly<{ [K in "a"]: string }>',
        'export type C = Readonly<{ readonly [K in "a"]: string }>',
        'export type D = Readonly<{ f(): void }>',
        'export type E = Readonly<Record<string, string>>',
        'export type F = Readonly<{ -readonly [K in "a"]: string }>',
        'export type G = { readonly a: string }',
      ].join('\n'),
      ['error', 'keyword']
    ),
    {
      messageCount: 3,
      output: [
        'export type A = { readonly a: string; readonly b: number }',
        'export type B = { readonly [K in "a"]: string }',
        'export type C = { readonly [K in "a"]: string }',
        'export type D = Readonly<{ f(): void }>',
        'export type E = Readonly<Record<string, string>>',
        'export type F = Readonly<{ -readonly [K in "a"]: string }>',
        'export type G = { readonly a: string }',
      ].join('\n'),
    }
  )
})
