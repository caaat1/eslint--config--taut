import type { RuleEntry } from '../../rule/entry/type.ts';
export type RulesDifference = Readonly<{
    actual: RuleEntry;
    expected: RuleEntry;
    rule: string;
}>;
