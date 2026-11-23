import type { Layer } from '../../../layer/type.ts'
import { roleTestDecision } from '../decision/const.ts'

export const roleTestLayer: Layer = {
  baseline: [],
  decision: roleTestDecision,
}
