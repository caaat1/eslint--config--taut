import type { Linter } from 'eslint';
import type { Decision } from '../../decision/type.ts';
export declare function buildLayer(baseline: readonly Linter.Config[], decisions: readonly Decision[]): Linter.Config[];
