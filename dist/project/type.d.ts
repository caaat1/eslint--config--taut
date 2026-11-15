import type { Linter } from 'eslint';
import type { Decision } from '../decision/type.ts';
import type { Layer } from '../layer/type.ts';
export type Project = {
    readonly config: readonly Linter.Config[];
    readonly decision: readonly Decision[];
    readonly layer: readonly Layer[];
};
