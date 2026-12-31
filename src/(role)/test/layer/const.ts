import type { Layer } from 'eslint-decision'

import { roleTestDecision } from '../decision/const.ts'

export const roleTestLayer: Layer = {
  baseline: [],
  decision: roleTestDecision,
}
