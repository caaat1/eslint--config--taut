import {
  decisionConventionReasonMixed,
  decisionConventionReasonStrictest,
  decisionConventionReasonStyle,
} from '../../../../(decision)/convention/(reason)/index.ts'
import type { DecisionConvention } from '../../../../(decision)/convention/type.ts'
import { booleanNamePrefix } from '../../../../boolean/name/prefix/const.ts'
import { pluginUnicornNamespace } from '../../namespace/const.ts'

const prefix = `${pluginUnicornNamespace}/`

function convention(
  rule: string,
  ...options: readonly unknown[]
): DecisionConvention {
  return { kind: 'convention', options, rule: `${prefix}${rule}` }
}

export const pluginUnicornDecisionConvention: readonly DecisionConvention[] = [
  convention('catch-error-name', { ignore: [], name: 'error' }),
  convention('class-reference-in-static-methods', {
    preferSuper: true,
    preferThis: true,
  }),
  {
    ...convention('consistent-boolean-name', {
      checkArguments: 'always',
      checkFields: 'never',
      checkFunctions: 'always',
      checkMethods: 'always',
      checkVariables: 'always',
      ignore: [],
      prefixes: Object.fromEntries(
        booleanNamePrefix.map((word) => [word, true])
      ),
      wrappers: {},
    }),
    ...decisionConventionReasonStrictest,
  },
  convention('consistent-conditional-object-spread', 'logical'),
  convention('consistent-export-decorator-position', 'above'),
  {
    ...convention('consistent-function-style', {
      callbacks: 'arrow-function',
      default: 'declaration',
      defaultExport: 'declaration',
      namedExports: 'declaration',
      namedFunctions: 'declaration',
      objectProperties: 'arrow-function',
      reassignedVariables: 'arrow-function',
      typedVariables: 'arrow-function',
    }),
    ...decisionConventionReasonMixed,
  },
  convention('consistent-json-file-read', 'string'),
  convention('default-export-style', {
    classes: 'inline',
    functions: 'inline',
  }),
  convention('dom-node-dataset', { preferAttributes: false }),
  convention('escape-case', 'uppercase'),
  convention('explicit-length-check', { 'non-zero': 'greater-than' }),
  convention('explicit-timer-delay', 'always'),
  {
    ...convention('filename-case', {
      case: 'camelCase',
      checkDirectories: true,
      ignore: [],
    }),
    ...decisionConventionReasonStyle,
  },
  convention('iteration-fallback-style', 'guard'),
  {
    ...convention('logical-assignment-operators', 'always', {
      enforceForIfStatements: true,
    }),
    ...decisionConventionReasonStrictest,
  },
  convention('no-unnecessary-polyfills'),
  {
    ...convention('number-literal-case', { hexadecimalValue: 'lowercase' }),
    ...decisionConventionReasonStyle,
  },
  convention('numeric-separators-style', {
    binary: { groupLength: 4, minimumDigits: 0 },
    hexadecimal: { groupLength: 2, minimumDigits: 0 },
    number: { groupLength: 3, minimumDigits: 5 },
    octal: { groupLength: 4, minimumDigits: 0 },
    onlyIfContainsSeparator: false,
  }),
  convention('operator-assignment', 'always'),
  {
    ...convention('prefer-switch', {
      emptyDefaultCase: 'do-nothing-comment',
      minimumCases: 3,
    }),
    ...decisionConventionReasonStyle,
  },
  convention('relative-url-style', 'never'),
  convention('single-line-block-comment-style', 'multiline', { ignore: [] }),
  convention('switch-case-braces', 'always'),
  convention('text-encoding-identifier-case', { withDash: false }),
]
