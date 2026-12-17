import type { DecisionDate } from '../../../decision/date/type.ts';
export type DecisionConventionReason = Readonly<{
    decided: DecisionDate;
    reason: string;
}>;
