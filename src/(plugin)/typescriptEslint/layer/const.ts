import type { Layer } from 'eslint-decision'

import { pluginTypescriptEslintBaseline } from '../baseline/const.ts'
import { pluginTypescriptEslintDecision } from '../decision/const.ts'

export const pluginTypescriptEslintLayer: Layer = {
  baseline: [pluginTypescriptEslintBaseline],
  decision: pluginTypescriptEslintDecision,
}
