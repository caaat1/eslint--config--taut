import { decisionConventionReasonStyle } from '../../../../(decision)/convention/(reason)/index.ts'
import type { DecisionConvention } from '../../../../(decision)/convention/type.ts'
import { pluginPrettierOption } from '../../../prettier/option/const.ts'
import { pluginJsonFile } from '../../file/const.ts'
import { pluginJsonPrettierOverride } from '../../prettier/override/const.ts'

export const pluginJsonDecisionConvention: readonly DecisionConvention[] = [
  {
    files: [...pluginJsonFile],
    kind: 'convention',
    options: [{ form: 'NFC' }],
    rule: 'json/no-unnormalized-keys',
  },
  {
    files: [...pluginJsonFile],
    kind: 'convention',
    options: [
      { ...pluginPrettierOption, ...pluginJsonPrettierOverride.options },
      { usePrettierrc: false },
    ],
    rule: 'prettier/prettier',
    ...decisionConventionReasonStyle,
  },
]
