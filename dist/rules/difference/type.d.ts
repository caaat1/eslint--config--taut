import type { RuleEntry } from '../../rule/entry/type.ts';
export type RulesDifference = {
    readonly actual: RuleEntry;
    readonly expected: RuleEntry;
    readonly rule: string;
};
