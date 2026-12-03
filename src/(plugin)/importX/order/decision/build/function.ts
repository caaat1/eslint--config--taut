import { decisionConventionReasonStyle } from '../../../../../(decision)/convention/(reason)/index.ts'
import type { DecisionConvention } from '../../../../../(decision)/convention/type.ts'
import type { DecisionHandover } from '../../../../../(decision)/handover/type.ts'
import { fileCode } from '../../../../../(file)/code/const.ts'
import type { Decision } from '../../../../../decision/type.ts'
import type { PluginImportXOrderVariant } from '../../variant/type.ts'

const order = 'import-x/order'
const bySource = [
  'builtin',
  'external',
  'internal',
  'parent',
  'sibling',
  'index',
]

function orderBy(
  options: Readonly<Record<string, unknown>>
): DecisionConvention {
  return {
    files: [...fileCode],
    kind: 'convention',
    options: [{ alphabetize: { order: 'ignore' }, ...options }],
    rule: order,
    ...decisionConventionReasonStyle,
  }
}

const handOverSortImports: DecisionHandover = {
  by: order,
  decided: '2026-11-17',
  files: [...fileCode],
  kind: 'handover',
  reason:
    'import order has one owner: import-x/order holds the order the house ' +
    'chose, groups by source included',
  rule: 'sort-imports',
}

export function buildPluginImportXOrderDecision(
  variant: PluginImportXOrderVariant
): readonly Decision[] {
  const byVariant: Readonly<
    Record<PluginImportXOrderVariant, readonly Decision[]>
  > = {
    byName: [
      orderBy({ groups: bySource, 'newlines-between': 'always' }),
      {
        decided: '2026-12-03',
        files: [...fileCode],
        kind: 'convention',
        options: [
          {
            allowSeparatedGroups: true,
            ignoreCase: false,
            ignoreDeclarationSort: false,
            ignoreMemberSort: true,
            memberSyntaxSortOrder: ['none', 'all', 'multiple', 'single'],
          },
        ],
        reason:
          'byName sorts the imports inside each group import-x/order makes; ' +
          'the groups stand apart by blank lines, so sorting starts again ' +
          'after each, and the names inside braces belong to perfectionist, ' +
          'which sorts them as it sorts every list; letter case counts, as ' +
          'in every other order the house keeps',
        rule: 'sort-imports',
      },
    ],
    groups: [
      orderBy({ groups: bySource, 'newlines-between': 'always' }),
      handOverSortImports,
    ],
    none: [
      orderBy({ groups: [], named: false, 'newlines-between': 'ignore' }),
      handOverSortImports,
    ],
    typesApart: [
      orderBy({ groups: [...bySource, 'type'], 'newlines-between': 'always' }),
      handOverSortImports,
    ],
  }
  return byVariant[variant]
}
