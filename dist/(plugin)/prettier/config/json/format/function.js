import { pluginPrettierOption } from "../../../option/const.js";
import { pluginPrettierConfig } from "../../const.js";
export function formatPluginPrettierConfigJson() {
    const json = JSON.stringify(pluginPrettierConfig, undefined, pluginPrettierOption.tabWidth);
    return `${json}\n`;
}
