import type { Layer } from 'eslint-decision'

import { buildPluginImportXLayer } from './build/function.ts'

export const pluginImportXLayer: Layer = buildPluginImportXLayer({
  importOrder: 'groups',
})
