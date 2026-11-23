import type { Layer } from '../../../layer/type.ts'
import { pluginMarkdownBaseline } from '../baseline/const.ts'
import { pluginMarkdownDecision } from '../decision/const.ts'

export const pluginMarkdownLayer: Layer = {
  baseline: [pluginMarkdownBaseline],
  decision: pluginMarkdownDecision,
}
