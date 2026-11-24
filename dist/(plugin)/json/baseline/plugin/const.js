import json from '@eslint/json';
import prettier from 'eslint-plugin-prettier';
import unicorn from 'eslint-plugin-unicorn';
import { ensureEslintPlugin } from "../../../../eslint/plugin/ensure/function.js";
import { pluginPrettierNamespace } from "../../../prettier/namespace/const.js";
import { pluginUnicornNamespace } from "../../../unicorn/namespace/const.js";
import { pluginJsonNamespace } from "../../namespace/const.js";
export const pluginJsonBaselinePlugin = {
    [pluginJsonNamespace]: ensureEslintPlugin(json),
    [pluginPrettierNamespace]: ensureEslintPlugin(prettier),
    [pluginUnicornNamespace]: ensureEslintPlugin(unicorn),
};
