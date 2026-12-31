import type { Layer } from 'eslint-decision'

import { pluginStylisticBaseline } from '../baseline/const.ts'
import { pluginStylisticDecision } from '../decision/const.ts'

export const pluginStylisticLayer: Layer = {
  baseline: [pluginStylisticBaseline],
  decision: pluginStylisticDecision,
}
