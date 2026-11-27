import assert from 'node:assert/strict'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import { ESLint } from 'eslint'

import { buildProjectConfig } from '../../project/config/build/function.ts'
import { pluginTypescriptEslintLayer } from '../typescriptEslint/layer/const.ts'

import { pluginTautLayer } from './layer/const.ts'
import { pluginTautNamespace } from './namespace/const.ts'

const source: Readonly<Record<string, string>> = {
  'abstract.ts':
    'export abstract class Base {\n' +
    '  abstract abstractMethod(): string\n' +
    '  abstract abstractProp: string\n' +
    '  abstract get abstractGetter(): string\n' +
    '  concreteMethod(): string {\n' +
    "    return 'base'\n" +
    '  }\n' +
    '}\n',
  'overrideOnImplementation.ts':
    "import { Base } from './abstract.ts'\n" +
    'export class OverrideOnImplementation extends Base {\n' +
    '  override abstractMethod(): string {\n' +
    "    return 'method'\n" +
    '  }\n' +
    "  override abstractProp = 'field'\n" +
    '  override get abstractGetter(): string {\n' +
    "    return 'getter'\n" +
    '  }\n' +
    '}\n',
  'overrideValid.ts':
    "import { Base } from './abstract.ts'\n" +
    'export class Implementer extends Base {\n' +
    '  abstractMethod(): string {\n' +
    "    return 'method'\n" +
    '  }\n' +
    "  abstractProp = 'field'\n" +
    '  get abstractGetter(): string {\n' +
    "    return 'getter'\n" +
    '  }\n' +
    '  override concreteMethod(): string {\n' +
    "    return 'replaces a concrete member'\n" +
    '  }\n' +
    '}\n' +
    'export class BelowAnImplementer extends Implementer {\n' +
    '  override abstractMethod(): string {\n' +
    "    return 'replaces a concrete implementation'\n" +
    '  }\n' +
    '}\n' +
    'export abstract class Narrower extends Base {\n' +
    "  abstract override abstractMethod(): 'narrow'\n" +
    '}\n',
  'readonlyDropped.ts':
    'export abstract class Base {\n' +
    '  abstract readonly abstractReadonly: string\n' +
    "  readonly concreteReadonly: string = 'base'\n" +
    '}\n' +
    'export class DropsAbstractReadonly extends Base {\n' +
    "  abstractReadonly = 'dropped'\n" +
    "  override readonly concreteReadonly = 'kept'\n" +
    '}\n' +
    'export class DropsConcreteReadonly extends Base {\n' +
    "  readonly abstractReadonly = 'kept'\n" +
    "  override concreteReadonly = 'dropped'\n" +
    '}\n',
  'readonlyValid.ts':
    'export abstract class Base {\n' +
    '  abstract readonly abstractReadonly: string\n' +
    "  readonly concreteReadonly: string = 'base'\n" +
    "  mutable = 'base'\n" +
    '}\n' +
    'export class KeepsReadonly extends Base {\n' +
    "  readonly abstractReadonly = 'kept'\n" +
    "  override readonly concreteReadonly = 'kept'\n" +
    "  override mutable = 'never readonly on the ancestor'\n" +
    "  fresh = 'no ancestor to match'\n" +
    '}\n' +
    'export class NarrowsToReadonly extends Base {\n' +
    "  readonly abstractReadonly = 'kept'\n" +
    "  override readonly mutable = 'narrower, not widened'\n" +
    '}\n',
  'visibilityValid.ts':
    'export class Base {\n' +
    "  protected static protectedStaticMember = 'base'\n" +
    '  protected protectedMember(): string {\n' +
    "    return 'base'\n" +
    '  }\n' +
    '  publicMember(): string {\n' +
    "    return 'base'\n" +
    '  }\n' +
    '}\n' +
    'export class KeepsVisibility extends Base {\n' +
    "  protected static override protectedStaticMember = 'kept'\n" +
    "  static protectedMember = 'no static ancestor'\n" +
    '  protected override protectedMember(): string {\n' +
    "    return 'kept'\n" +
    '  }\n' +
    '  override publicMember(): string {\n' +
    "    return 'kept'\n" +
    '  }\n' +
    '  private freshMember(): string {\n' +
    "    return 'no ancestor to compare'\n" +
    '  }\n' +
    '}\n',
  'visibilityWidened.ts':
    'export class Base {\n' +
    "  protected static protectedStaticMember = 'base'\n" +
    '  protected protectedMember(): string {\n' +
    "    return 'base'\n" +
    '  }\n' +
    '}\n' +
    'export class Widens extends Base {\n' +
    "  static override protectedStaticMember = 'widened'\n" +
    '  override protectedMember(): string {\n' +
    "    return 'widened'\n" +
    '  }\n' +
    '}\n' +
    'export class Middle extends Base {}\n' +
    'export class WidensPastMiddle extends Middle {\n' +
    "  static override protectedStaticMember = 'widened past a middle'\n" +
    '}\n',
}

const prefix = `${pluginTautNamespace}/`
const config = buildProjectConfig({
  decision: [],
  layer: [pluginTypescriptEslintLayer, pluginTautLayer],
})

async function lintTaut(): Promise<string[]> {
  const cwd = await mkdtemp(path.join(tmpdir(), 'taut-plugin-'))
  await Promise.all([
    writeFile(
      path.join(cwd, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          allowImportingTsExtensions: true,
          module: 'nodenext',
          noEmit: true,
          strict: true,
        },
        include: ['*.ts'],
      })
    ),
    writeFile(path.join(cwd, 'package.json'), '{"type":"module"}\n'),
    ...Object.entries(source).map(async ([name, text]) => {
      await writeFile(path.join(cwd, name), text)
    }),
  ])
  const eslint = new ESLint({
    cwd,
    overrideConfig: config,
    overrideConfigFile: true,
  })
  const results = await eslint.lintFiles(['*.ts'])
  return results.flatMap(({ filePath, messages }) =>
    messages
      .filter(
        ({ fatal, ruleId }) =>
          (ruleId ?? '').startsWith(prefix) || (fatal ?? false)
      )
      .map(
        ({ line, message, ruleId }) =>
          `${path.basename(filePath)}:${String(line)} ${ruleId ?? ''}: ${
            message
          }`
      )
  )
}

const override = `${prefix}no-override-for-abstract`
const readonly = `${prefix}no-readonly-widening`
const visibility = `${prefix}no-visibility-widening`

await test('each rule reports its cases and nothing in the valid ones', async () => {
  assert.deepEqual(await lintTaut(), [
    `overrideOnImplementation.ts:3 ${override}: 'abstractMethod' ` +
      "implements an abstract member of 'Base' and replaces nothing; drop " +
      '`override`.',
    `overrideOnImplementation.ts:6 ${override}: 'abstractProp' implements ` +
      "an abstract member of 'Base' and replaces nothing; drop `override`.",
    `overrideOnImplementation.ts:7 ${override}: 'abstractGetter' ` +
      "implements an abstract member of 'Base' and replaces nothing; drop " +
      '`override`.',
    `readonlyDropped.ts:6 ${readonly}: 'abstractReadonly' is declared ` +
      "`readonly` on ancestor 'Base' but not here; keep it `readonly`, or " +
      "the ancestor's `readonly` is a lie for this subclass.",
    `readonlyDropped.ts:11 ${readonly}: 'concreteReadonly' is declared ` +
      "`readonly` on ancestor 'Base' but not here; keep it `readonly`, or " +
      "the ancestor's `readonly` is a lie for this subclass.",
    `visibilityWidened.ts:8 ${visibility}: 'protectedStaticMember' widens ` +
      "visibility from 'protected' (an ancestor’s) to 'public'; keep it " +
      "'protected'.",
    `visibilityWidened.ts:9 ${visibility}: 'protectedMember' widens ` +
      "visibility from 'protected' (an ancestor’s) to 'public'; keep it " +
      "'protected'.",
    `visibilityWidened.ts:15 ${visibility}: 'protectedStaticMember' widens ` +
      "visibility from 'protected' (an ancestor’s) to 'public'; keep it " +
      "'protected'.",
  ])
})
