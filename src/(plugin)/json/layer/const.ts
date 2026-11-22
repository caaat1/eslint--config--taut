import type { Layer } from '../../../layer/type.ts'
import { pluginJsonBaseline } from '../baseline/const.ts'
import { pluginJsonDecision } from '../decision/const.ts'

export const pluginJsonLayer: Layer = {
  baseline: pluginJsonBaseline,
  decision: pluginJsonDecision,
}
