import { fileJson } from '../../../../(file)/json/const.ts'
import { fileJson5 } from '../../../../(file)/json5/const.ts'
import { fileJsonc } from '../../../../(file)/jsonc/const.ts'
import type { PluginPrettierOverride } from '../../../prettier/override/type.ts'

export const pluginJsonPrettierOverride: PluginPrettierOverride = {
  files: [...fileJson, ...fileJsonc, ...fileJson5],
  options: { trailingComma: 'none' },
}
