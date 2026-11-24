import plugin from 'eslint-plugin-de-morgan';
import { fileCode } from "../../../(file)/code/const.js";
import { ensureEslintPlugin } from "../../../eslint/plugin/ensure/function.js";
import { pluginDeMorganNamespace } from "../namespace/const.js";
const prefix = `${pluginDeMorganNamespace}/`;
const withoutOption = ['no-negated-conjunction', 'no-negated-disjunction'];
export const pluginDeMorganBaseline = {
    files: [...fileCode],
    name: 'taut/baseline/de-morgan',
    plugins: { [pluginDeMorganNamespace]: ensureEslintPlugin(plugin) },
    rules: Object.fromEntries(withoutOption.map((rule) => [`${prefix}${rule}`, 'error'])),
};
