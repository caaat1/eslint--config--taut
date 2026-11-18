import type { Layer } from '../../../layer/type.ts'
import { pluginDeMorganBaseline } from '../baseline/const.ts'

export const pluginDeMorganLayer: Layer = {
  baseline: [pluginDeMorganBaseline],
  decision: [],
}
