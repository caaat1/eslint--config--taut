import type { Layer } from 'eslint-decision'

import { pluginSecurityBaseline } from '../baseline/const.ts'

export const pluginSecurityLayer: Layer = {
  baseline: [pluginSecurityBaseline],
  decision: [],
}
