import type { Decision } from '../type.ts';
import type { DecisionCheckUndecided } from './undecided/type.ts';
import type { DecisionCheckUnowned } from './unowned/type.ts';
export type DecisionCheck = Readonly<{
    stale: readonly Decision[];
    undecided: readonly DecisionCheckUndecided[];
    unowned: readonly DecisionCheckUnowned[];
}>;
