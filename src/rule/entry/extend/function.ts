import type { Linter } from 'eslint'

import { extendRuleOptions } from '../../options/extend/function.ts'
import { splitRuleEntry } from '../split/function.ts'

export function extendRuleEntry(
  entry: Linter.RuleEntry,
  extra: Readonly<Record<string, unknown>>
): Linter.RuleEntry {
  const [severity, ...options] = splitRuleEntry(entry)
  return [severity, ...extendRuleOptions(options, extra)]
}
