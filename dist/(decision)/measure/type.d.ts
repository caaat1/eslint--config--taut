import type { DecisionDate } from '../../decision/date/type.ts';
export type DecisionMeasure = {
    readonly decided: DecisionDate;
    readonly files?: readonly string[];
    readonly kind: 'measure';
    readonly options: readonly unknown[];
    readonly reason: string;
    readonly rule: string;
};
