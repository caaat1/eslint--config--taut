import type { Linter } from 'eslint'

import { decisionConventionReasonStyle } from '../../../(decision)/convention/(reason)/index.ts'
import type { DecisionConvention } from '../../../(decision)/convention/type.ts'
import type { DecisionPolicy } from '../../../(decision)/policy/type.ts'
import { fileMarkdown } from '../../../(file)/markdown/const.ts'
import type { Decision } from '../../../decision/type.ts'
import { extendRuleEntry } from '../../../rule/entry/extend/function.ts'
import { pluginPrettierOption } from '../../prettier/option/const.ts'
import { pluginMarkdownBaseline } from '../baseline/const.ts'
import { pluginMarkdownNamespace } from '../namespace/const.ts'
import { pluginMarkdownPrettierOverride } from '../prettier/override/const.ts'

const decided = '2026-11-23'
const prefix = `${pluginMarkdownNamespace}/`

const nameFixed = [
  'AGENTS',
  'CHANGELOG',
  'CLAUDE',
  'CODE_OF_CONDUCT',
  'CONTRIBUTING',
  'README',
  'SECURITY',
  'SKILL',
  'THIRD_PARTY_NOTICES',
]

function convention(
  rule: string,
  ...options: readonly unknown[]
): DecisionConvention {
  return { kind: 'convention', options, rule }
}

function policy(rule: string, ...options: readonly unknown[]): DecisionPolicy {
  return {
    decided,
    kind: 'policy',
    options,
    reason: 'a project lists its own',
    rule,
  }
}

function readBaselineEntry(rule: string): Linter.RuleEntry {
  const entry = pluginMarkdownBaseline.rules?.[rule]
  if (entry === undefined) {
    throw new Error(`${rule}: not in the baseline`)
  }
  return entry
}

const byKind: Readonly<Record<string, readonly Decision[]>> = {
  convention: [
    {
      ...convention(`${prefix}fenced-code-meta`, 'never'),
      ...decisionConventionReasonStyle,
    },
    convention(`${prefix}heading-increment`),
    convention(`${prefix}no-multiple-h1`),
    {
      ...convention(
        'prettier/prettier',
        { ...pluginPrettierOption, ...pluginMarkdownPrettierOverride.options },
        { usePrettierrc: false }
      ),
      ...decisionConventionReasonStyle,
    },
  ],
  policy: [
    policy(`${prefix}fenced-code-language`, { required: [] }),
    policy('unicorn/require-frontmatter-fields', { fields: [] }),
  ],
  relaxation: [
    {
      decided,
      entry: extendRuleEntry(readBaselineEntry('unicorn/filename-case'), {
        ignore: [String.raw`^(?:${nameFixed.join('|')})\.md$`],
      }),
      kind: 'relaxation',
      lesson:
        'a naming rule governs the names the house chooses, not the names ' +
        'it has to quote',
      reason:
        'these names are fixed by the tools that read or write them, or by ' +
        'a convention GitHub and npm look for; the house does not choose ' +
        'their case',
      rule: 'unicorn/filename-case',
    },
  ],
}

export const pluginMarkdownDecision: readonly Decision[] = Object.values(byKind)
  .flat()
  .map((decision) => ({
    ...decision,
    files: decision.files ?? [...fileMarkdown],
  }))
