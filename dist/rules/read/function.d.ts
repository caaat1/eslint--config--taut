import type { ESLint, Linter } from 'eslint';
export declare function readRules(eslint: ESLint, file: string): Promise<Linter.RulesRecord>;
