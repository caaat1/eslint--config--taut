import type { DecisionDate } from '../../decision/date/type.ts';
export type DecisionPolicy = {
    readonly decided: DecisionDate;
    readonly files?: readonly string[];
    readonly kind: 'policy';
    readonly options: readonly unknown[];
    readonly reason: string;
    readonly rule: string;
};
