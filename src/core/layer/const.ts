import type { Layer } from '../../layer/type.ts'
import { coreBaseline } from '../baseline/const.ts'
import { coreDecision } from '../decision/const.ts'

export const coreLayer: Layer = {
  baseline: [coreBaseline],
  decision: coreDecision,
}
