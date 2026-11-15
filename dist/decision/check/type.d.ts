import type { Decision } from '../type.ts';
import type { DecisionCheckUndecided } from './undecided/type.ts';
export type DecisionCheck = {
    readonly stale: readonly Decision[];
    readonly undecided: readonly DecisionCheckUndecided[];
};
