import plugin from 'eslint-plugin-prettier';
import { fileCode } from "../../../(file)/code/const.js";
import { ensureEslintPlugin } from "../../../eslint/plugin/ensure/function.js";
import { pluginPrettierNamespace } from "../namespace/const.js";
export const pluginPrettierBaseline = {
    files: [...fileCode],
    name: 'taut/baseline/prettier',
    plugins: { [pluginPrettierNamespace]: ensureEslintPlugin(plugin) },
    rules: {},
};
