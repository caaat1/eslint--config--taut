import type { Linter } from 'eslint';
import type { Decision } from '../decision/type.ts';
export type Project = {
    readonly baseline: readonly Linter.Config[];
    readonly config: readonly Linter.Config[];
    readonly decision: readonly Decision[];
};
