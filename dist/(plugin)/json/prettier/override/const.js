import { fileJson } from "../../../../(file)/json/const.js";
import { fileJson5 } from "../../../../(file)/json5/const.js";
import { fileJsonc } from "../../../../(file)/jsonc/const.js";
export const pluginJsonPrettierOverride = {
    files: [...fileJson, ...fileJsonc, ...fileJson5],
    options: { trailingComma: 'none' },
};
