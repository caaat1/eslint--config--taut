import type { Layer } from 'eslint-decision'

import { buildEnvironmentNodeLayer } from '../../../(environment)/node/layer/build/function.ts'
import {
  buildPluginImportXLayer,
  pluginDeMorganLayer,
  pluginEslintCommentsLayer,
  pluginJsdocLayer,
  pluginJsonLayer,
  pluginMarkdownLayer,
  pluginNLayer,
  pluginPerfectionistLayer,
  pluginPrettierLayer,
  pluginPromiseLayer,
  pluginRegexpLayer,
  pluginSecurityLayer,
  pluginStylisticLayer,
  pluginTautLayer,
  pluginTypescriptEslintLayer,
  pluginUnicornLayer,
} from '../../../(plugin)/index.ts'
import { roleTestLayer } from '../../../(role)/test/layer/const.ts'
import { coreLayer } from '../../../core/layer/const.ts'

import type { LayerListBuildSubject } from './subject/type.ts'

export function buildLayerList({
  engines,
  importOrder = 'groups',
}: LayerListBuildSubject): Layer[] {
  return [
    coreLayer,
    pluginTypescriptEslintLayer,
    pluginUnicornLayer,
    buildPluginImportXLayer({ importOrder }),
    pluginPromiseLayer,
    pluginSecurityLayer,
    pluginRegexpLayer,
    pluginDeMorganLayer,
    pluginJsdocLayer,
    pluginPerfectionistLayer,
    pluginEslintCommentsLayer,
    buildEnvironmentNodeLayer({ engines }),
    pluginNLayer,
    pluginPrettierLayer,
    pluginStylisticLayer,
    pluginJsonLayer,
    pluginMarkdownLayer,
    pluginTautLayer,
    roleTestLayer,
  ]
}
