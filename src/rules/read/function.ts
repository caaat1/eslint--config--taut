import type { ESLint, Linter } from 'eslint'

import { isObject } from '../../object/is/function.ts'

function isRulesRecord(value: unknown): value is Linter.RulesRecord {
  return isObject(value)
}

export async function readRules(
  eslint: ESLint,
  file: string
): Promise<Linter.RulesRecord> {
  const config: unknown = await eslint.calculateConfigForFile(file)
  if (!isObject(config) || !('rules' in config)) {
    return {}
  }
  if (isRulesRecord(config.rules)) {
    return config.rules
  }
  return {}
}
