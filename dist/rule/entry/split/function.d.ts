import type { Linter } from 'eslint';
import type { RuleEntry } from '../type.ts';
export declare function splitRuleEntry(entry: RuleEntry): readonly [Linter.RuleSeverity, ...unknown[]];
