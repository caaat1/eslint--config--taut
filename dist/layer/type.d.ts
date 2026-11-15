import type { Linter } from 'eslint';
import type { Decision } from '../decision/type.ts';
export type Layer = {
    readonly baseline: readonly Linter.Config[];
    readonly decision: readonly Decision[];
};
