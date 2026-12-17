import type { DecisionDate } from '../../decision/date/type.ts';
export type DecisionPolicy = Readonly<{
    decided: DecisionDate;
    files?: readonly string[];
    kind: 'policy';
    options: readonly unknown[];
    reason: string;
    rule: string;
}>;
