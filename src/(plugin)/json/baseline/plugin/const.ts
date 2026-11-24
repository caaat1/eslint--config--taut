import json from '@eslint/json'
import type { ESLint } from 'eslint'
import prettier from 'eslint-plugin-prettier'
import unicorn from 'eslint-plugin-unicorn'

import { ensureEslintPlugin } from '../../../../eslint/plugin/ensure/function.ts'
import { pluginPrettierNamespace } from '../../../prettier/namespace/const.ts'
import { pluginUnicornNamespace } from '../../../unicorn/namespace/const.ts'
import { pluginJsonNamespace } from '../../namespace/const.ts'

export const pluginJsonBaselinePlugin: Readonly<Record<string, ESLint.Plugin>> =
  {
    [pluginJsonNamespace]: ensureEslintPlugin(json),
    [pluginPrettierNamespace]: ensureEslintPlugin(prettier),
    [pluginUnicornNamespace]: ensureEslintPlugin(unicorn),
  }
