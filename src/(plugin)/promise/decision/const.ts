import { decisionConventionReasonStrictest } from '../../../(decision)/convention/(reason)/index.ts'
import { fileCode } from '../../../(file)/code/const.ts'
import type { Decision } from '../../../decision/type.ts'
import { pluginPromiseNamespace } from '../namespace/const.ts'

const prefix = `${pluginPromiseNamespace}/`

const byKind: Readonly<Record<string, readonly Decision[]>> = {
  convention: [
    {
      kind: 'convention',
      options: [{ rejectPattern: '^reject$', resolvePattern: '^resolve$' }],
      rule: `${prefix}param-names`,
      ...decisionConventionReasonStrictest,
    },
  ],
  relaxation: [
    {
      decided: '2026-11-17',
      entry: 'off',
      kind: 'relaxation',
      lesson:
        'check what era a rule was written for; a guard against a missing ' +
        'built-in turns into a ban on using it',
      reason:
        'a rule for ES5 environments, which lacked Promise; the house ' +
        'targets ES2024, where it is built in, and unicorn’s rules prefer ' +
        'its newer static methods',
      rule: `${prefix}no-native`,
    },
  ],
}

export const pluginPromiseDecision: readonly Decision[] = Object.values(byKind)
  .flat()
  .map((decision) => ({ ...decision, files: decision.files ?? [...fileCode] }))
