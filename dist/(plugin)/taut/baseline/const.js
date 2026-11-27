import { pluginTypescriptEslintFile } from "../../typescriptEslint/file/const.js";
import { pluginTaut } from "../const.js";
import { pluginTautNamespace } from "../namespace/const.js";
// The rules read the type checker, so they run where typed linting does.
export const pluginTautBaseline = {
    files: [...pluginTypescriptEslintFile],
    name: 'taut/baseline/taut',
    plugins: { [pluginTautNamespace]: pluginTaut },
    rules: Object.fromEntries(Object.keys(pluginTaut.rules ?? {}).map((rule) => [
        `${pluginTautNamespace}/${rule}`,
        'error',
    ])),
};
