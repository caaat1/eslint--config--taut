import type { Config } from 'prettier'

import { pluginJsonPrettierOverride } from '../../json/prettier/override/const.ts'
import { pluginMarkdownPrettierOverride } from '../../markdown/prettier/override/const.ts'
import { pluginPrettierOption } from '../option/const.ts'

export const pluginPrettierConfig: Config = {
  ...pluginPrettierOption,
  overrides: [pluginJsonPrettierOverride, pluginMarkdownPrettierOverride].map(
    ({ files, options }) => ({ files: [...files], options: { ...options } })
  ),
}
