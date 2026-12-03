import { pluginJsonFile } from "../../file/const.js";
export const pluginJsonPrettierOverride = {
    files: [...pluginJsonFile],
    options: { trailingComma: 'none' },
};
