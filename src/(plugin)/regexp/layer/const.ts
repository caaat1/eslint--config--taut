import type { Layer } from '../../../layer/type.ts'
import { pluginRegexpBaseline } from '../baseline/const.ts'
import { pluginRegexpDecision } from '../decision/const.ts'

export const pluginRegexpLayer: Layer = {
  baseline: [pluginRegexpBaseline],
  decision: pluginRegexpDecision,
}
