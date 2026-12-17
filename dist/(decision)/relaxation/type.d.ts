import type { Linter } from 'eslint';
import type { DecisionDate } from '../../decision/date/type.ts';
export type DecisionRelaxation = Readonly<{
    decided: DecisionDate;
    entry: Linter.RuleEntry;
    files?: readonly string[];
    kind: 'relaxation';
    lesson: string;
    reason: string;
    rule: string;
}>;
