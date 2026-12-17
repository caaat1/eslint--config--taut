import assert from 'node:assert/strict'
import { test } from 'node:test'

import { meta, parseForESLint } from '@typescript-eslint/parser'
import { Linter } from 'eslint'

import { pluginTaut } from '../../const.ts'
import { pluginTautNamespace } from '../../namespace/const.ts'

const rule = `${pluginTautNamespace}/no-writable-type-member`
const config: Linter.Config[] = [
  {
    files: ['**/*.ts'],
    languageOptions: { parser: { meta, parseForESLint } },
    plugins: { [pluginTautNamespace]: pluginTaut },
    rules: { [rule]: 'error' },
  },
]

function verify(text: string): Linter.LintMessage[] {
  const linter = new Linter({ configType: 'flat' })
  return linter.verify(text, config, { filename: 'probe.ts' })
}

function lint(text: string): string[] {
  return verify(text).map(({ line, message }) => `${String(line)}: ${message}`)
}

function suggest(text: string): string[] {
  return verify(text)
    .flatMap(({ suggestions }) => suggestions ?? [])
    .map(({ fix }) => {
      const { range, text: replacement } = fix
      const [start, end] = range
      return text.slice(0, start) + replacement + text.slice(end)
    })
}

await test('readonly members pass, by wrapping or by the keyword', () => {
  assert.deepEqual(
    lint(
      [
        'export type A = Readonly<{ a: string; f(): void; set s(v: string) }>',
        'export type B = { readonly a: string; readonly [k: string]: string }',
        'export type C = { get g(): string; (x: number): string }',
        'export type D = Readonly<{ a: string } & { b: string }>',
        'export type E = Readonly<{ a: string } | undefined>',
        'export type F = Readonly<Partial<Pick<{ a: string }, "a">>>',
        'export type G = Readonly<{ [K in "a"]: string }>',
        'export type H = { readonly [K in "a"]: string }',
        'export type I = { +readonly [K in "a"]: string }',
        'export type J = Readonly<{ -readonly [K in "a"]: string }>',
        'export type K = Readonly<Record<string, string>>',
        'export interface L { readonly a: string; get g(): string }',
      ].join('\n')
    ),
    []
  )
})

await test('a writable member is reported where it is declared', () => {
  assert.deepEqual(
    lint(
      [
        'export type A = { a: string; readonly b: string }',
        'export type B = { [k: string]: string }',
        'export type C = { f(): void; set s(v: string) }',
        'export type D = { [K in "a"]: string }',
        'export type E = { -readonly [K in "a"]: string }',
        'export type F = Record<string, string>',
        'export type G = Readonly<Array<{ a: string }>>',
        'export type H = Readonly<{ inner: { a: string } }>',
        'export interface I { a: string }',
      ].join('\n')
    ),
    [
      "1: 'a' is writable; wrap its object type in `Readonly<>` or mark it " +
        '`readonly`.',
      '2: This index signature is writable; wrap its object type in ' +
        '`Readonly<>` or mark it `readonly`.',
      "3: 'f' can be reassigned, as a method or setter signature; wrap its " +
        'object type in `Readonly<>`, or declare it a `readonly` property.',
      "3: 's' can be reassigned, as a method or setter signature; wrap its " +
        'object type in `Readonly<>`, or declare it a `readonly` property.',
      '4: This mapped type makes writable members; wrap it in `Readonly<>` ' +
        'or mark it `readonly`.',
      '5: This mapped type makes writable members; wrap it in `Readonly<>` ' +
        'or mark it `readonly`.',
      '6: `Record` makes writable members; wrap it in `Readonly<>`.',
      "7: 'a' is writable; wrap its object type in `Readonly<>` or mark it " +
        '`readonly`.',
      "8: 'a' is writable; wrap its object type in `Readonly<>` or mark it " +
        '`readonly`.',
      "9: 'a' is writable; wrap its object type in `Readonly<>` or mark it " +
        '`readonly`.',
    ]
  )
})

await test('the suggestions mark a member readonly or wrap the type', () => {
  assert.deepEqual(
    suggest(
      'export type A = { a: string }\n' +
        'export type B = { [K in "a"]: string }\n' +
        'export type C = Record<string, string>\n'
    ),
    [
      'export type A = { readonly a: string }\n' +
        'export type B = { [K in "a"]: string }\n' +
        'export type C = Record<string, string>\n',
      'export type A = { a: string }\n' +
        'export type B = Readonly<{ [K in "a"]: string }>\n' +
        'export type C = Record<string, string>\n',
      'export type A = { a: string }\n' +
        'export type B = { [K in "a"]: string }\n' +
        'export type C = Readonly<Record<string, string>>\n',
    ]
  )
})
