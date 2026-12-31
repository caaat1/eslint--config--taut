import type { Layer } from 'eslint-decision'

import { pluginTautBaseline } from '../baseline/const.ts'

export const pluginTautLayer: Layer = {
  baseline: [pluginTautBaseline],
  decision: [],
}
