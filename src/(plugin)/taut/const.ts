import type { ESLint } from 'eslint'

import packageJson from '../../../package.json' with { type: 'json' }
import { ensureEslintPlugin } from '../../eslint/plugin/ensure/function.ts'

import { pluginTautRuleNoOverrideForAbstract } from './(rule)/noOverrideForAbstract/const.ts'
import { pluginTautRuleNoReadonlyWidening } from './(rule)/noReadonlyWidening/const.ts'
import { pluginTautRuleNoVisibilityWidening } from './(rule)/noVisibilityWidening/const.ts'
import { pluginTautRuleNoWritableTypeMember } from './(rule)/noWritableTypeMember/const.ts'
import { pluginTautRuleReadonlyTypeStyle } from './(rule)/readonlyTypeStyle/const.ts'

export const pluginTaut: ESLint.Plugin = ensureEslintPlugin({
  meta: { name: packageJson.name, version: packageJson.version },
  rules: {
    'no-override-for-abstract': pluginTautRuleNoOverrideForAbstract,
    'no-readonly-widening': pluginTautRuleNoReadonlyWidening,
    'no-visibility-widening': pluginTautRuleNoVisibilityWidening,
    'no-writable-type-member': pluginTautRuleNoWritableTypeMember,
    'readonly-type-style': pluginTautRuleReadonlyTypeStyle,
  },
})
