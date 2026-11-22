import type { Layer } from '../../../layer/type.ts'
import { pluginStylisticBaseline } from '../baseline/const.ts'
import { pluginStylisticDecision } from '../decision/const.ts'

export const pluginStylisticLayer: Layer = {
  baseline: [pluginStylisticBaseline],
  decision: pluginStylisticDecision,
}
