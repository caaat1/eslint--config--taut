import type { Linter } from 'eslint';
import type { Layer } from '../type.ts';
export declare function buildLayer({ baseline, decision }: Layer): Linter.Config[];
