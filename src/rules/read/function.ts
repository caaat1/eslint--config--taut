import type { ESLint, Linter } from 'eslint'

function isRulesRecord(value: unknown): value is Linter.RulesRecord {
  return typeof value === 'object' && value !== null
}

export async function readRules(
  eslint: ESLint,
  file: string
): Promise<Linter.RulesRecord> {
  const config: unknown = await eslint.calculateConfigForFile(file)
  if (typeof config !== 'object' || config === null || !('rules' in config)) {
    return {}
  }
  if (isRulesRecord(config.rules)) {
    return config.rules
  }
  return {}
}
