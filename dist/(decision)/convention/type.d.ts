import type { DecisionDate } from '../../decision/date/type.ts';
export type DecisionConvention = {
    readonly decided?: DecisionDate;
    readonly files?: readonly string[];
    readonly kind: 'convention';
    readonly options: readonly unknown[];
    readonly reason?: string;
    readonly rule: string;
};
