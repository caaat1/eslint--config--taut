import type { Linter } from 'eslint';
export type RulesDifference = {
    readonly actual: Linter.RuleEntry;
    readonly expected: Linter.RuleEntry;
    readonly rule: string;
};
