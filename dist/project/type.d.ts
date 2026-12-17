import type { Linter } from 'eslint';
import type { Decision } from '../decision/type.ts';
import type { Layer } from '../layer/type.ts';
export type Project = Readonly<{
    config: readonly Linter.Config[];
    decision: readonly Decision[];
    layer: readonly Layer[];
}>;
