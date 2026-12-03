import {
  decisionConventionReasonStrictest,
  decisionConventionReasonStyle,
} from '../../../(decision)/convention/(reason)/index.ts'
import type { DecisionConvention } from '../../../(decision)/convention/type.ts'
import type { DecisionMeasure } from '../../../(decision)/measure/type.ts'
import { fileCode } from '../../../(file)/code/const.ts'
import type { Decision } from '../../../decision/type.ts'
import { pluginRegexpNamespace } from '../namespace/const.ts'

const decided = '2026-11-18'
const prefix = `${pluginRegexpNamespace}/`

function convention(
  rule: string,
  ...options: readonly unknown[]
): DecisionConvention {
  return { kind: 'convention', options, rule: `${prefix}${rule}` }
}

function measure(
  rule: string,
  ...options: readonly unknown[]
): DecisionMeasure {
  return {
    decided,
    kind: 'measure',
    options,
    reason: "the rule's default, to revisit on the fresh codebase",
    rule: `${prefix}${rule}`,
  }
}

const byKind: Readonly<Record<string, readonly Decision[]>> = {
  convention: [
    {
      ...convention('hexadecimal-escape', 'never'),
      ...decisionConventionReasonStyle,
    },
    {
      ...convention('letter-case', {
        caseInsensitive: 'lowercase',
        controlEscape: 'uppercase',
        hexadecimalEscape: 'uppercase',
        unicodeEscape: 'uppercase',
      }),
      ...decisionConventionReasonStyle,
    },
    {
      ...convention('match-any', { allows: ['dotAll'] }),
      ...decisionConventionReasonStrictest,
    },
    {
      ...convention('prefer-d', { insideCharacterClass: 'd' }),
      ...decisionConventionReasonStrictest,
    },
    convention('sort-character-class-elements', {
      order: [
        String.raw`\s`,
        String.raw`\w`,
        String.raw`\d`,
        String.raw`\p`,
        '*',
        String.raw`\q`,
        '[]',
      ],
    }),
    convention('unicode-escape', 'unicodeCodePointEscape'),
    {
      ...convention('unicode-property', {
        generalCategory: 'never',
        key: 'long',
        property: { binary: 'long', generalCategory: 'long', script: 'long' },
      }),
      ...decisionConventionReasonStyle,
    },
  ],
  measure: [measure('prefer-character-class', { minAlternatives: 3 })],
  relaxation: [
    {
      decided,
      entry: ['error', { target: 'alphanumeric' }],
      kind: 'relaxation',
      lesson: 'two rules about the same notation must agree on its domain',
      reason:
        'preferring ranges of every character demands ranges that ' +
        'no-obscure-range forbids; ranges are preferred where they are ' +
        'allowed',
      rule: `${prefix}prefer-range`,
    },
  ],
}

export const pluginRegexpDecision: readonly Decision[] = Object.values(byKind)
  .flat()
  .map((decision) => ({ ...decision, files: decision.files ?? [...fileCode] }))
