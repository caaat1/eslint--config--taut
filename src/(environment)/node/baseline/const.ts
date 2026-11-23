import type { Linter } from 'eslint'
import globals from 'globals'

import { fileCodeJsCommonJs } from '../../../(file)/(code)/(js)/commonJs/const.ts'
import { fileCode } from '../../../(file)/code/const.ts'

export const environmentNodeBaseline: readonly Linter.Config[] = [
  {
    files: [...fileCode],
    languageOptions: { globals: globals.nodeBuiltin },
    name: 'taut/baseline/environment/node',
  },
  {
    files: [...fileCodeJsCommonJs],
    languageOptions: { globals: globals.node },
    name: 'taut/baseline/environment/node/commonjs',
  },
]
