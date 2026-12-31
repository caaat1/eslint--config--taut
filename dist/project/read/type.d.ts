import type { Linter } from 'eslint';
import type { Project } from '../type.ts';
export type ProjectRead = Readonly<{
    config: readonly Linter.Config[];
    project: Project;
}>;
