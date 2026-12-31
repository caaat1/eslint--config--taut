import type { DecisionDate } from 'eslint-decision';
export type DecisionConventionReason = Readonly<{
    decided: DecisionDate;
    reason: string;
}>;
