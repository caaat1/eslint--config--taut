import type { Layer } from 'eslint-decision'

import { coreBaseline } from '../baseline/const.ts'
import { coreDecision } from '../decision/const.ts'

export const coreLayer: Layer = {
  baseline: [coreBaseline],
  decision: coreDecision,
}
