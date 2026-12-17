import type { RulesDifference } from '../../../rules/difference/type.ts';
export type DecisionCheckUndecided = Readonly<{
    difference: RulesDifference;
    file: string;
}>;
