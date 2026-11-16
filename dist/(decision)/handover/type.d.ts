import type { DecisionDate } from '../../decision/date/type.ts';
export type DecisionHandover = {
    readonly by: string;
    readonly decided: DecisionDate;
    readonly files?: readonly string[];
    readonly kind: 'handover';
    readonly reason: string;
    readonly rule: string;
};
