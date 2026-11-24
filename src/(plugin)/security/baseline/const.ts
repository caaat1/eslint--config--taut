import type { Linter } from 'eslint'
import plugin from 'eslint-plugin-security'

import { fileCode } from '../../../(file)/code/const.ts'
import { ensureEslintPlugin } from '../../../eslint/plugin/ensure/function.ts'
import { pluginSecurityNamespace } from '../namespace/const.ts'

const prefix = `${pluginSecurityNamespace}/`

const withoutOption = [
  'detect-bidi-characters',
  'detect-buffer-noassert',
  'detect-child-process',
  'detect-disable-mustache-escape',
  'detect-eval-with-expression',
  'detect-invisible-characters',
  'detect-new-buffer',
  'detect-no-csrf-before-method-override',
  'detect-non-literal-fs-filename',
  'detect-non-literal-regexp',
  'detect-non-literal-require',
  'detect-object-injection',
  'detect-possible-timing-attacks',
  'detect-pseudoRandomBytes',
  'detect-unsafe-regex',
]

export const pluginSecurityBaseline: Linter.Config = {
  files: [...fileCode],
  name: 'taut/baseline/security',
  plugins: { [pluginSecurityNamespace]: ensureEslintPlugin(plugin) },
  rules: Object.fromEntries(
    withoutOption.map((rule) => [`${prefix}${rule}`, 'error'])
  ),
}
