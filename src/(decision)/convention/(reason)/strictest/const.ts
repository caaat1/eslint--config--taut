import type { DecisionConventionReason } from '../../reason/type.ts'

export const decisionConventionReasonStrictest: DecisionConventionReason = {
  decided: '2026-11-29',
  reason:
    'the strictest setting: when the rule fires, it sends the code looking ' +
    'for a way to satisfy it, not around it, and that search teaches and ' +
    'often improves the code, its structure included',
}
