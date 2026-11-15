import type { ESLint, Linter } from 'eslint';
import type { Decision } from '../../type.ts';
export type DecisionCheckSubject = {
    readonly actual: ESLint.Options;
    readonly baseline: readonly Linter.Config[];
    readonly cwd: string;
    readonly decisions: readonly Decision[];
    readonly files: readonly string[];
};
