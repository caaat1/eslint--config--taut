import type { Linter } from 'eslint';
import type { DecisionDate } from '../../decision/date/type.ts';
export type DecisionTightening = Readonly<{
    decided: DecisionDate;
    entry: Linter.RuleEntry;
    files?: readonly string[];
    kind: 'tightening';
    lesson: string;
    reason: string;
    rule: string;
}>;
