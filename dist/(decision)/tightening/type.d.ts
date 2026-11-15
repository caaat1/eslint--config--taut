import type { Linter } from 'eslint';
import type { DecisionDate } from '../../decision/date/type.ts';
export type DecisionTightening = {
    readonly decided: DecisionDate;
    readonly entry: Linter.RuleEntry;
    readonly files?: readonly string[];
    readonly kind: 'tightening';
    readonly lesson: string;
    readonly reason: string;
    readonly rule: string;
};
