import type { Layer } from 'eslint-decision'

import { pluginMarkdownBaseline } from '../baseline/const.ts'
import { pluginMarkdownDecision } from '../decision/const.ts'

export const pluginMarkdownLayer: Layer = {
  baseline: [pluginMarkdownBaseline],
  decision: pluginMarkdownDecision,
}
