import type { Layer } from 'eslint-decision'

import { pluginPerfectionistBaseline } from '../baseline/const.ts'
import { pluginPerfectionistDecision } from '../decision/const.ts'

export const pluginPerfectionistLayer: Layer = {
  baseline: [pluginPerfectionistBaseline],
  decision: pluginPerfectionistDecision,
}
