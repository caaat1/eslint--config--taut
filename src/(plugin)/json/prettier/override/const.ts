import type { PluginPrettierOverride } from '../../../prettier/override/type.ts'
import { pluginJsonFile } from '../../file/const.ts'

export const pluginJsonPrettierOverride: PluginPrettierOverride = {
  files: [...pluginJsonFile],
  options: { trailingComma: 'none' },
}
