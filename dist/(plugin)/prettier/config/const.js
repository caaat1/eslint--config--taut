import { pluginJsonPrettierOverride } from "../../json/prettier/override/const.js";
import { pluginMarkdownPrettierOverride } from "../../markdown/prettier/override/const.js";
import { pluginPrettierOption } from "../option/const.js";
export const pluginPrettierConfig = {
    ...pluginPrettierOption,
    overrides: [pluginJsonPrettierOverride, pluginMarkdownPrettierOverride].map(({ files, options }) => ({ files: [...files], options: { ...options } })),
};
