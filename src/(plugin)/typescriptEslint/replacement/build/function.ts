import type { Linter } from 'eslint'

import type { Layer } from '../../../../layer/type.ts'
import { extendRuleEntry } from '../../../../rule/entry/extend/function.ts'
import { pluginTypescriptEslintNamespace } from '../../namespace/const.ts'
import { pluginTypescriptEslintReplacement } from '../const.ts'

const prefix = `${pluginTypescriptEslintNamespace}/`

function readCoreEntry(core: Layer, base: string): Linter.RuleEntry {
  for (const config of core.baseline) {
    const entry = config.rules?.[base]
    if (entry !== undefined) {
      return entry
    }
  }
  const found = core.decision.find(
    (decision) => decision.rule === base && 'options' in decision
  )
  if (found === undefined || !('options' in found)) {
    throw new Error(`${base}: in neither the core baseline nor its records`)
  }
  return ['error', ...found.options]
}

export function buildPluginTypescriptEslintReplacement(
  core: Layer
): Linter.RulesRecord {
  const rules: Linter.RulesRecord = {}
  for (const [name, { base, extra = {} }] of Object.entries(
    pluginTypescriptEslintReplacement
  )) {
    rules[base] = 'off'
    rules[`${prefix}${name}`] = extendRuleEntry(
      readCoreEntry(core, base),
      extra
    )
  }
  return rules
}
