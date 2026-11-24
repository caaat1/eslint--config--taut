import type { Linter } from 'eslint'
import plugin from 'eslint-plugin-de-morgan'

import { fileCode } from '../../../(file)/code/const.ts'
import { ensureEslintPlugin } from '../../../eslint/plugin/ensure/function.ts'
import { pluginDeMorganNamespace } from '../namespace/const.ts'

const prefix = `${pluginDeMorganNamespace}/`

const withoutOption = ['no-negated-conjunction', 'no-negated-disjunction']

export const pluginDeMorganBaseline: Linter.Config = {
  files: [...fileCode],
  name: 'taut/baseline/de-morgan',
  plugins: { [pluginDeMorganNamespace]: ensureEslintPlugin(plugin) },
  rules: Object.fromEntries(
    withoutOption.map((rule) => [`${prefix}${rule}`, 'error'])
  ),
}
