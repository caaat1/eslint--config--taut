import { fileMarkdown } from '../../../../(file)/markdown/const.ts'
import type { PluginPrettierOverride } from '../../../prettier/override/type.ts'

export const pluginMarkdownPrettierOverride: PluginPrettierOverride = {
  files: [...fileMarkdown],
  options: { proseWrap: 'preserve' },
}
