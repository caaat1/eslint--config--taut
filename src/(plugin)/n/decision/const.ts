import type { Linter } from 'eslint'

import { decisionConventionReasonStyle } from '../../../(decision)/convention/(reason)/index.ts'
import type { DecisionConvention } from '../../../(decision)/convention/type.ts'
import type { DecisionPolicy } from '../../../(decision)/policy/type.ts'
import { fileCode } from '../../../(file)/code/const.ts'
import type { Decision } from '../../../decision/type.ts'
import { extendRuleEntry } from '../../../rule/entry/extend/function.ts'
import { pluginNBaseline } from '../baseline/const.ts'
import { pluginNNamespace } from '../namespace/const.ts'

const decided = '2026-11-23'
const prefix = `${pluginNNamespace}/`

const globalPreferred = [
  'buffer',
  'console',
  'crypto',
  'process',
  'text-decoder',
  'text-encoder',
  'timers',
  'url',
  'url-search-params',
]

function convention(
  rule: string,
  ...options: readonly unknown[]
): DecisionConvention {
  return { kind: 'convention', options, rule: `${prefix}${rule}` }
}

function policy({
  options,
  reason,
  rule,
}: Pick<DecisionPolicy, 'options' | 'reason' | 'rule'>): DecisionPolicy {
  return { decided, kind: 'policy', options, reason, rule: `${prefix}${rule}` }
}

function readBaselineEntry(rule: string): Linter.RuleEntry {
  const entry = pluginNBaseline.rules?.[rule]
  if (entry === undefined) {
    throw new Error(`${rule}: not in the baseline`)
  }
  return entry
}

const byKind: Readonly<Record<string, readonly Decision[]>> = {
  convention: [
    ...globalPreferred.map((name) =>
      convention(`prefer-global/${name}`, 'always')
    ),
    convention('exports-style', 'module.exports', { allowBatchAssign: false }),
    convention('file-extension-in-import', 'always'),
    {
      ...convention('handle-callback-err', '^(?:error|.+Error)$'),
      ...decisionConventionReasonStyle,
    },
  ],
  policy: [
    policy({
      options: [['callback', 'cb', 'next']],
      reason: 'the rule’s own list; a project extends it',
      rule: 'callback-return',
    }),
    policy({
      options: [],
      reason: 'a project lists its own',
      rule: 'no-restricted-import',
    }),
    policy({
      options: [],
      reason: 'a project lists its own',
      rule: 'no-restricted-require',
    }),
  ],
  relaxation: [
    {
      decided,
      entry: extendRuleEntry(readBaselineEntry(`${prefix}no-top-level-await`), {
        ignoreBin: true,
      }),
      kind: 'relaxation',
      lesson:
        'a rule’s reason sets its reach: where its danger cannot happen, ' +
        'it only blocks what another rule demands',
      reason:
        'the rule guards against `require()` of a module with top-level ' +
        'await, which throws (`ERR_REQUIRE_ASYNC_MODULE`); an executable ' +
        'is run, never required, and unicorn’s prefer-top-level-await asks ' +
        'for top-level await there, while every other form is reported',
      rule: `${prefix}no-top-level-await`,
    },
  ],
}

export const pluginNDecision: readonly Decision[] = Object.values(byKind)
  .flat()
  .map((decision) => ({ ...decision, files: decision.files ?? [...fileCode] }))
