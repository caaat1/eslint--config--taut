import type { Linter } from 'eslint'

import { pluginTypescriptEslintFile } from '../../typescriptEslint/file/const.ts'
import { pluginTaut } from '../const.ts'
import { pluginTautNamespace } from '../namespace/const.ts'

// The rules read the type checker, so they run where typed linting does.
export const pluginTautBaseline: Linter.Config = {
  files: [...pluginTypescriptEslintFile],
  name: 'taut/baseline/taut',
  plugins: { [pluginTautNamespace]: pluginTaut },
  rules: Object.fromEntries(
    Object.keys(pluginTaut.rules ?? {}).map((rule) => [
      `${pluginTautNamespace}/${rule}`,
      'error',
    ])
  ),
}
