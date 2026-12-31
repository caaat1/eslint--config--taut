import type { Decision } from 'eslint-decision'

import { decisionConventionReasonStyle } from '../../../(decision)/convention/(reason)/index.ts'
import { fileCode } from '../../../(file)/code/const.ts'
import { pluginPrettierOption } from '../option/const.ts'

export const pluginPrettierDecision: readonly Decision[] = [
  {
    files: [...fileCode],
    kind: 'convention',
    options: [{ ...pluginPrettierOption }, { usePrettierrc: false }],
    rule: 'prettier/prettier',
    ...decisionConventionReasonStyle,
  },
]
