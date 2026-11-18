import type { Layer } from '../../../layer/type.ts'
import { pluginJsdocBaseline } from '../baseline/const.ts'
import { pluginJsdocDecision } from '../decision/const.ts'

export const pluginJsdocLayer: Layer = {
  baseline: [pluginJsdocBaseline],
  decision: pluginJsdocDecision,
}
