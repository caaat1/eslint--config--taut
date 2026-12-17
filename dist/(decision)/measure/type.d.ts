import type { DecisionDate } from '../../decision/date/type.ts';
export type DecisionMeasure = Readonly<{
    decided: DecisionDate;
    files?: readonly string[];
    kind: 'measure';
    options: readonly unknown[];
    reason: string;
    rule: string;
}>;
