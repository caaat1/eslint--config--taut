import type { Linter } from 'eslint';
import type { RulesDifference } from '../difference/type.ts';
export declare function compareRules(expected: Linter.RulesRecord, actual: Linter.RulesRecord): RulesDifference[];
