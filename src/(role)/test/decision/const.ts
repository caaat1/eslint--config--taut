import type { Linter } from 'eslint'

import { fileCodeJs } from '../../../(file)/(code)/js/const.ts'
import { buildFileCodeTest } from '../../../(file)/(code)/test/build/function.ts'
import { fileCodeTest } from '../../../(file)/(code)/test/const.ts'
import { pluginImportXDecision } from '../../../(plugin)/importX/decision/const.ts'
import { pluginPrettierOption } from '../../../(plugin)/prettier/option/const.ts'
import { pluginStylisticBaseline } from '../../../(plugin)/stylistic/baseline/const.ts'
import { pluginStylisticMaxLenIgnorePattern } from '../../../(plugin)/stylistic/max/len/ignore/pattern/const.ts'
import { pluginTypescriptEslintBaseline } from '../../../(plugin)/typescriptEslint/baseline/const.ts'
import { pluginTypescriptEslintFile } from '../../../(plugin)/typescriptEslint/file/const.ts'
import type { Decision } from '../../../decision/type.ts'
import { extendRuleEntry } from '../../../rule/entry/extend/function.ts'

const decided = '2026-11-23'
const ruleCondition = '@typescript-eslint/no-unnecessary-condition'
const ruleExtraneous = 'import-x/no-extraneous-dependencies'
const ruleMaxLen = '@stylistic/max-len'
const widthLine = String(pluginPrettierOption.printWidth)
const widthStringLine = 120
const lineNotComment = String.raw`(?!\s*(?:\/\/|\/\*|\*))`
const backtick = '`'
const lineHoldingString = `(?=.*['"${backtick}])`
const lineWithinWidth = `.{0,${String(widthStringLine)}}$`
const lineStart = `^${lineNotComment}${lineHoldingString}`
const patternStringLine = `${lineStart}${lineWithinWidth}`

const lessonInputOwn =
  'a guard against untrusted input guards nothing where every input is the ' +
  'test’s own'

const numberLiteral = {
  lesson:
    'a number is magic where its meaning hides; in a test the number is the ' +
    'meaning',
  reason:
    'a test states its data literally: an expected value, a sample’s ' +
    'option, a count; a name would stand between the assertion and the ' +
    'value it checks',
}

function readEntry(config: Linter.Config, rule: string): Linter.RuleEntry {
  const entry = config.rules?.[rule]
  if (entry === undefined) {
    throw new Error(`${rule}: not in its baseline`)
  }
  return entry
}

function readRelaxationEntry(
  decision: readonly Decision[],
  rule: string
): Linter.RuleEntry {
  const found = decision.find(
    (each) => each.rule === rule && each.kind === 'relaxation'
  )
  if (found?.kind !== 'relaxation') {
    throw new Error(`${rule}: no relaxation to extend`)
  }
  return found.entry
}

export const roleTestDecision: readonly Decision[] = [
  {
    decided,
    entry: extendRuleEntry(readEntry(pluginStylisticBaseline, ruleMaxLen), {
      ignorePattern: [
        pluginStylisticMaxLenIgnorePattern,
        patternStringLine,
      ].join('|'),
    }),
    files: [...fileCodeTest],
    kind: 'relaxation',
    lesson:
      'a formatter’s layout can leave a line no form under the limit; such ' +
      'a line needs a band, not a contortion',
    reason:
      'Prettier keeps a test call on one line whatever its width, and joins ' +
      'split pieces that fit one indented line, which no-useless-concat ' +
      'then merges back; a test title or a squeezed string then fits under ' +
      `${widthLine} only by rewording, so in test files a line holding a ` +
      `string may run to ${String(widthStringLine)} columns, while source ` +
      `code keeps ${widthLine}`,
    rule: ruleMaxLen,
  },
  {
    decided,
    entry: extendRuleEntry(
      readEntry(pluginTypescriptEslintBaseline, ruleCondition),
      { checkTypePredicates: false }
    ),
    files: buildFileCodeTest(pluginTypescriptEslintFile),
    kind: 'relaxation',
    lesson:
      'an assertion typed as a type guard checks values, not types; a rule ' +
      'that reads only the types calls it unnecessary',
    reason:
      'node:assert declares deepEqual and strictEqual as type assertions ' +
      '(`asserts actual is T`), so asserting a value of the expected type ' +
      'reads as an unnecessary condition, though the call compares values ' +
      'at runtime',
    rule: ruleCondition,
  },
  {
    decided,
    entry: 'off',
    files: [...fileCodeTest],
    kind: 'relaxation',
    lesson: lessonInputOwn,
    reason:
      'a test reads and writes inside the temporary directory it has just ' +
      'made, under names from its own samples; the rule guards against a ' +
      'path an attacker could steer, and a test takes no outside input',
    rule: 'security/detect-non-literal-fs-filename',
  },
  {
    decided,
    entry: 'off',
    files: [...fileCodeTest],
    kind: 'relaxation',
    lesson: lessonInputOwn,
    reason:
      'a test indexes its own samples and results by keys it wrote, and ' +
      'takes no outside input',
    rule: 'security/detect-object-injection',
  },
  {
    decided,
    entry: extendRuleEntry(
      readRelaxationEntry(pluginImportXDecision, ruleExtraneous),
      { devDependencies: true }
    ),
    files: [...fileCodeTest],
    kind: 'relaxation',
    lesson:
      'a dependency rule asks who will run the file; for a test, that is ' +
      'the developer',
    reason:
      'tests run only where the package is developed, so its ' +
      'devDependencies are installed, and a test is never shipped',
    rule: ruleExtraneous,
  },
  {
    decided,
    entry: 'off',
    files: [...fileCodeTest],
    kind: 'relaxation',
    lesson:
      'a coupling limit counts what others must take along; a leaf nobody ' +
      'imports carries no one',
    reason:
      'a test imports the stack it exercises, layer by layer, and nothing ' +
      'imports a test, so its imports couple no other module',
    rule: 'import-x/max-dependencies',
  },
  {
    decided: '2026-11-24',
    entry: 'off',
    files: [...fileCodeTest],
    kind: 'relaxation',
    lesson:
      'a path known only at run time is a risk where it comes from ' +
      'outside; a test walks its own tree',
    reason:
      'a test may load every module of a folder it walks, to hold a ' +
      'fact about each',
    rule: 'import-x/no-dynamic-require',
  },
  {
    decided: '2026-11-24',
    files: [...fileCodeTest],
    kind: 'measure',
    options: [{ max: 500 }],
    reason:
      'a test file holds one unit’s cases and grows with its behaviour, ' +
      'one test file per unit',
    rule: 'max-lines',
  },
  {
    ...numberLiteral,
    decided,
    entry: 'off',
    files: buildFileCodeTest(fileCodeJs),
    kind: 'relaxation',
    rule: 'no-magic-numbers',
  },
  {
    ...numberLiteral,
    decided,
    entry: 'off',
    files: buildFileCodeTest(pluginTypescriptEslintFile),
    kind: 'relaxation',
    rule: '@typescript-eslint/no-magic-numbers',
  },
]
