import type { Linter } from 'eslint'

import { fileCodeTest } from '../../../(file)/(code)/test/const.ts'
import { pluginPrettierOption } from '../../../(plugin)/prettier/option/const.ts'
import { pluginStylisticBaseline } from '../../../(plugin)/stylistic/baseline/const.ts'
import { pluginStylisticMaxLenIgnorePattern } from '../../../(plugin)/stylistic/max/len/ignore/pattern/const.ts'
import type { Decision } from '../../../decision/type.ts'
import { extendRuleEntry } from '../../../rule/entry/extend/function.ts'

const ruleMaxLen = '@stylistic/max-len'
const widthLine = String(pluginPrettierOption.printWidth)
const widthStringLine = 120
const lineNotComment = String.raw`(?!\s*(?:\/\/|\/\*|\*))`
const backtick = '`'
const lineHoldingString = `(?=.*['"${backtick}])`
const patternStringLine =
  `^${lineNotComment}${lineHoldingString}` + `.{0,${String(widthStringLine)}}$`

function readMaxLenEntry(): Linter.RuleEntry {
  const entry = pluginStylisticBaseline.rules?.[ruleMaxLen]
  if (entry === undefined) {
    throw new Error(`${ruleMaxLen}: not in the stylistic baseline`)
  }
  return entry
}

export const roleTestDecision: readonly Decision[] = [
  {
    decided: '2026-11-23',
    entry: extendRuleEntry(readMaxLenEntry(), {
      ignorePattern: [
        pluginStylisticMaxLenIgnorePattern,
        patternStringLine,
      ].join('|'),
    }),
    files: [...fileCodeTest],
    kind: 'relaxation',
    lesson:
      'a formatter’s layout can leave a line no form under the limit; such ' +
      'a line needs a band, not a contortion',
    reason:
      'Prettier keeps a test call on one line whatever its width, and joins ' +
      'split pieces that fit one indented line, which no-useless-concat ' +
      'then merges back; a test title or a squeezed string then fits under ' +
      `${widthLine} only by rewording, so in test files a line holding a ` +
      `string may run to ${String(widthStringLine)} columns, while source ` +
      `code keeps ${widthLine}`,
    rule: ruleMaxLen,
  },
]
