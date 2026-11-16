import type { Decision } from '../type.ts';
import type { DecisionCheckUndecided } from './undecided/type.ts';
import type { DecisionCheckUnowned } from './unowned/type.ts';
export type DecisionCheck = {
    readonly stale: readonly Decision[];
    readonly undecided: readonly DecisionCheckUndecided[];
    readonly unowned: readonly DecisionCheckUnowned[];
};
