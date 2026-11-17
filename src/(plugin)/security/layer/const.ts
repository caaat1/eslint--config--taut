import type { Layer } from '../../../layer/type.ts'
import { pluginSecurityBaseline } from '../baseline/const.ts'

export const pluginSecurityLayer: Layer = {
  baseline: [pluginSecurityBaseline],
  decision: [],
}
