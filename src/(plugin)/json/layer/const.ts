import type { Layer } from 'eslint-decision'

import { pluginJsonBaseline } from '../baseline/const.ts'
import { pluginJsonDecision } from '../decision/const.ts'

export const pluginJsonLayer: Layer = {
  baseline: pluginJsonBaseline,
  decision: pluginJsonDecision,
}
