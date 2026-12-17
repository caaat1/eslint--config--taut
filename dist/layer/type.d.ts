import type { Linter } from 'eslint';
import type { Decision } from '../decision/type.ts';
export type Layer = Readonly<{
    baseline: readonly Linter.Config[];
    decision: readonly Decision[];
}>;
