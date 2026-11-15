import type { Layer } from '../../../layer/type.ts'
import { pluginTypescriptEslintBaseline } from '../baseline/const.ts'
import { pluginTypescriptEslintDecision } from '../decision/const.ts'

export const pluginTypescriptEslintLayer: Layer = {
  baseline: [pluginTypescriptEslintBaseline],
  decision: pluginTypescriptEslintDecision,
}
