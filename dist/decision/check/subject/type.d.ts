import type { ESLint } from 'eslint';
import type { Decision } from '../../../decision/type.ts';
import type { Layer } from '../../../layer/type.ts';
export type DecisionCheckSubject = {
    readonly actual: ESLint.Options;
    readonly cwd: string;
    readonly decision: readonly Decision[];
    readonly files: readonly string[];
    readonly layer: readonly Layer[];
};
