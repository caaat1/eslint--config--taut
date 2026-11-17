import type { Layer } from '../../../layer/type.ts'

import { buildPluginImportXLayer } from './build/function.ts'

export const pluginImportXLayer: Layer = buildPluginImportXLayer({
  importOrder: 'groups',
})
