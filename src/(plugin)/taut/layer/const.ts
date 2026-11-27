import type { Layer } from '../../../layer/type.ts'
import { pluginTautBaseline } from '../baseline/const.ts'

export const pluginTautLayer: Layer = {
  baseline: [pluginTautBaseline],
  decision: [],
}
