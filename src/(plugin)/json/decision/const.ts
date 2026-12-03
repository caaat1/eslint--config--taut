import type { Linter } from 'eslint'

import type { DecisionHandover } from '../../../(decision)/handover/type.ts'
import { fileJsonPackage } from '../../../(file)/(json)/package/const.ts'
import { fileJsoncTool } from '../../../(file)/(jsonc)/tool/const.ts'
import type { Decision } from '../../../decision/type.ts'
import { extendRuleEntry } from '../../../rule/entry/extend/function.ts'
import { pluginUnicornNamespace } from '../../unicorn/namespace/const.ts'
import { pluginJsonBaseline } from '../baseline/const.ts'
import { pluginJsonFile } from '../file/const.ts'

import { pluginJsonDecisionConvention } from './convention/const.ts'

const decided = '2026-11-22'
const ruleCasing = 'unicorn/key-name-casing'

function readCasingEntry(): Linter.RuleEntry {
  const entry = pluginJsonBaseline
    .map(({ rules }) => rules?.[ruleCasing])
    .find((each) => each !== undefined)
  if (entry === undefined) {
    throw new Error(`${ruleCasing}: not in the JSON baseline`)
  }
  return entry
}

function handover(rule: string): DecisionHandover {
  return {
    by: 'prettier/prettier',
    decided,
    files: [...pluginJsonFile],
    kind: 'handover',
    reason:
      'layout has one owner: Prettier formats JSON as it formats code, ' +
      'and this rule either repeats what Prettier prints or contradicts it',
    rule: `${pluginUnicornNamespace}/${rule}`,
  }
}

export const pluginJsonDecision: readonly Decision[] = [
  ...pluginJsonDecisionConvention,
  handover('comma-spacing'),
  handover('indent'),
  {
    decided: '2026-11-27',
    entry: extendRuleEntry(readCasingEntry(), {
      ignore: [String.raw`^\$schema$`],
    }),
    files: [...pluginJsonFile],
    kind: 'relaxation',
    lesson:
      'a naming rule governs the names the house chooses, not the names ' +
      'it has to quote',
    reason:
      '`$schema` is a keyword JSON Schema defines, which editors read to ' +
      'validate and complete a file; the house cannot choose its case',
    rule: ruleCasing,
  },
  {
    decided,
    entry: 'off',
    files: [...fileJsonPackage],
    kind: 'relaxation',
    lesson:
      'where order carries meaning and the format has no escape, the ' +
      'file decides its own order',
    reason:
      'in package.json, the order of export and import conditions decides ' +
      'resolution, `default` last; JSON can hold no disable comment, and ' +
      'Prettier removes the blank lines that would split the object into ' +
      'groups',
    rule: 'json/sort-keys',
  },
  {
    decided,
    entry: 'off',
    files: [...fileJsonPackage, ...fileJsoncTool],
    kind: 'relaxation',
    lesson:
      'a naming rule governs the names the house chooses, not the names ' +
      'it has to quote',
    reason:
      'keys in package.json, tsconfig files and VS Code settings are names ' +
      'other tools define: scripts, packages, export paths, settings; the ' +
      'house cannot choose their case',
    rule: ruleCasing,
  },
]
