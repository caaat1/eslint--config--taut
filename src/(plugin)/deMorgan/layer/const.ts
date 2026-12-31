import type { Layer } from 'eslint-decision'

import { pluginDeMorganBaseline } from '../baseline/const.ts'

export const pluginDeMorganLayer: Layer = {
  baseline: [pluginDeMorganBaseline],
  decision: [],
}
