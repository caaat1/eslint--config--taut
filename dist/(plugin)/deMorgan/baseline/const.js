import plugin from 'eslint-plugin-de-morgan';
import { fileCode } from "../../../(file)/code/const.js";
import { ensureEslintPlugin } from "../../../eslint/plugin/ensure/function.js";
const prefix = 'de-morgan/';
const withoutOption = ['no-negated-conjunction', 'no-negated-disjunction'];
export const pluginDeMorganBaseline = {
    files: [...fileCode],
    name: 'taut/baseline/de-morgan',
    plugins: { 'de-morgan': ensureEslintPlugin(plugin) },
    rules: Object.fromEntries(withoutOption.map((rule) => [`${prefix}${rule}`, 'error'])),
};
