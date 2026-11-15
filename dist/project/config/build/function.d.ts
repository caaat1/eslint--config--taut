import type { Linter } from 'eslint';
import type { ProjectBuildSubject } from '../../build/subject/type.ts';
export declare function buildProjectConfig({ decision, layer, }: ProjectBuildSubject): Linter.Config[];
