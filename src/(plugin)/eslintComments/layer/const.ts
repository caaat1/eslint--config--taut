import type { Layer } from 'eslint-decision'

import { pluginEslintCommentsBaseline } from '../baseline/const.ts'
import { pluginEslintCommentsDecision } from '../decision/const.ts'

export const pluginEslintCommentsLayer: Layer = {
  baseline: pluginEslintCommentsBaseline,
  decision: pluginEslintCommentsDecision,
}
