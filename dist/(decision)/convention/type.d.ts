import type { DecisionDate } from '../../decision/date/type.ts';
export type DecisionConvention = Readonly<{
    decided?: DecisionDate;
    files?: readonly string[];
    kind: 'convention';
    options: readonly unknown[];
    reason?: string;
    rule: string;
}>;
