import type { Layer } from '../../../layer/type.ts'
import { pluginPromiseBaseline } from '../baseline/const.ts'
import { pluginPromiseDecision } from '../decision/const.ts'

export const pluginPromiseLayer: Layer = {
  baseline: [pluginPromiseBaseline],
  decision: pluginPromiseDecision,
}
