import type { Layer } from '../../../layer/type.ts'
import { pluginPrettierBaseline } from '../baseline/const.ts'
import { pluginPrettierDecision } from '../decision/const.ts'

export const pluginPrettierLayer: Layer = {
  baseline: [pluginPrettierBaseline],
  decision: pluginPrettierDecision,
}
