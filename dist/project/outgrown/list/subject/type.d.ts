import type { Linter } from 'eslint';
import type { Decision } from '../../../../decision/type.ts';
export type ProjectOutgrownListSubject = Readonly<{
    config: readonly Linter.Config[];
    cwd: string;
    decision: readonly Decision[];
    files: readonly string[];
}>;
