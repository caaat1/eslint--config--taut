import type { RulesDifference } from '../../../rules/difference/type.ts';
export type DecisionCheckUndecided = {
    readonly difference: RulesDifference;
    readonly file: string;
};
