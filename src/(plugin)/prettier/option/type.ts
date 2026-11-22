import type { RequiredOptions } from 'prettier'

import type { PluginPrettierOptionKey } from './key/type.ts'

export type PluginPrettierOption = Readonly<
  Pick<RequiredOptions, PluginPrettierOptionKey>
>
