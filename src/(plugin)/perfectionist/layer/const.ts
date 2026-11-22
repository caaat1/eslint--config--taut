import type { Layer } from '../../../layer/type.ts'
import { pluginPerfectionistBaseline } from '../baseline/const.ts'
import { pluginPerfectionistDecision } from '../decision/const.ts'

export const pluginPerfectionistLayer: Layer = {
  baseline: [pluginPerfectionistBaseline],
  decision: pluginPerfectionistDecision,
}
