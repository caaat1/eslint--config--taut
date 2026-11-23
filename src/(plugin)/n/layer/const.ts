import type { Layer } from '../../../layer/type.ts'
import { pluginNBaseline } from '../baseline/const.ts'
import { pluginNDecision } from '../decision/const.ts'

export const pluginNLayer: Layer = {
  baseline: [pluginNBaseline],
  decision: pluginNDecision,
}
