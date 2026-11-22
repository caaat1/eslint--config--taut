import plugin from 'eslint-plugin-prettier';
import { fileCode } from "../../../(file)/code/const.js";
import { ensureEslintPlugin } from "../../../eslint/plugin/ensure/function.js";
export const pluginPrettierBaseline = {
    files: [...fileCode],
    name: 'taut/baseline/prettier',
    plugins: { prettier: ensureEslintPlugin(plugin) },
    rules: {},
};
