import type { DecisionDate } from '../../decision/date/type.ts';
export type DecisionHandover = Readonly<{
    by: string;
    decided: DecisionDate;
    files?: readonly string[];
    kind: 'handover';
    reason: string;
    rule: string;
}>;
