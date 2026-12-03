import type { DecisionDate } from '../../../decision/date/type.ts';
export type DecisionConventionReason = {
    readonly decided: DecisionDate;
    readonly reason: string;
};
