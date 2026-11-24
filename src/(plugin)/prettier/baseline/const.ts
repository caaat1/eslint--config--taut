import type { Linter } from 'eslint'
import plugin from 'eslint-plugin-prettier'

import { fileCode } from '../../../(file)/code/const.ts'
import { ensureEslintPlugin } from '../../../eslint/plugin/ensure/function.ts'
import { pluginPrettierNamespace } from '../namespace/const.ts'

export const pluginPrettierBaseline: Linter.Config = {
  files: [...fileCode],
  name: 'taut/baseline/prettier',
  plugins: { [pluginPrettierNamespace]: ensureEslintPlugin(plugin) },
  rules: {},
}
