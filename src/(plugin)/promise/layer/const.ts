import type { Layer } from 'eslint-decision'

import { pluginPromiseBaseline } from '../baseline/const.ts'
import { pluginPromiseDecision } from '../decision/const.ts'

export const pluginPromiseLayer: Layer = {
  baseline: [pluginPromiseBaseline],
  decision: pluginPromiseDecision,
}
