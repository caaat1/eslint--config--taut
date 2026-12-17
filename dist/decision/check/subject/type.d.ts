import type { ESLint } from 'eslint';
import type { Decision } from '../../type.ts';
import type { Layer } from '../../../layer/type.ts';
export type DecisionCheckSubject = Readonly<{
    actual: ESLint.Options;
    cwd: string;
    decision: readonly Decision[];
    files: readonly string[];
    layer: readonly Layer[];
}>;
