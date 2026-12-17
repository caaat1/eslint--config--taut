import packageJson from '../../../package.json' with { type: 'json' };
import { ensureEslintPlugin } from "../../eslint/plugin/ensure/function.js";
import { pluginTautRuleNoOverrideForAbstract } from "./(rule)/noOverrideForAbstract/const.js";
import { pluginTautRuleNoReadonlyWidening } from "./(rule)/noReadonlyWidening/const.js";
import { pluginTautRuleNoVisibilityWidening } from "./(rule)/noVisibilityWidening/const.js";
import { pluginTautRuleNoWritableTypeMember } from "./(rule)/noWritableTypeMember/const.js";
import { pluginTautRuleReadonlyTypeStyle } from "./(rule)/readonlyTypeStyle/const.js";
export const pluginTaut = ensureEslintPlugin({
    meta: { name: packageJson.name, version: packageJson.version },
    rules: {
        'no-override-for-abstract': pluginTautRuleNoOverrideForAbstract,
        'no-readonly-widening': pluginTautRuleNoReadonlyWidening,
        'no-visibility-widening': pluginTautRuleNoVisibilityWidening,
        'no-writable-type-member': pluginTautRuleNoWritableTypeMember,
        'readonly-type-style': pluginTautRuleReadonlyTypeStyle,
    },
});
