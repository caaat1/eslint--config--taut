import type { Linter } from 'eslint'

import { buildLayer } from '../../../layer/build/function.ts'
import { pluginEslintCommentsBaseline } from '../baseline/const.ts'
import { pluginEslintCommentsDecision } from '../decision/const.ts'

export const pluginEslintCommentsLayer: Linter.Config[] = buildLayer(
  [pluginEslintCommentsBaseline],
  pluginEslintCommentsDecision
)
