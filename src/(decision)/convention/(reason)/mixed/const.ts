import type { DecisionConventionReason } from '../../reason/type.ts'
import { decisionConventionReasonStrictest } from '../strictest/const.ts'
import { decisionConventionReasonStyle } from '../style/const.ts'

export const decisionConventionReasonMixed: DecisionConventionReason = {
  decided: '2026-11-29',
  reason:
    `${decisionConventionReasonStyle.reason}; ` +
    `the rest is ${decisionConventionReasonStrictest.reason}`,
}
