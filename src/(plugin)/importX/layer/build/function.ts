import type { Layer } from 'eslint-decision'

import { pluginImportXBaseline } from '../../baseline/const.ts'
import { pluginImportXDecision } from '../../decision/const.ts'
import { buildPluginImportXOrderDecision } from '../../order/decision/build/function.ts'

import type { PluginImportXLayerBuildSubject } from './subject/type.ts'

export function buildPluginImportXLayer({
  importOrder,
}: PluginImportXLayerBuildSubject): Layer {
  return {
    baseline: [pluginImportXBaseline],
    decision: [
      ...pluginImportXDecision,
      ...buildPluginImportXOrderDecision(importOrder),
    ],
  }
}
