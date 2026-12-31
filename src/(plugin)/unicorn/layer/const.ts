import type { Layer } from 'eslint-decision'

import { pluginUnicornBaseline } from '../baseline/const.ts'
import { pluginUnicornDecision } from '../decision/const.ts'

export const pluginUnicornLayer: Layer = {
  baseline: [pluginUnicornBaseline],
  decision: pluginUnicornDecision,
}
