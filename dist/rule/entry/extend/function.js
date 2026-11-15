import { extendRuleOptions } from "../../options/extend/function.js";
export function extendRuleEntry(entry, extra) {
    const [severity, ...options] = Array.isArray(entry) ? entry : [entry];
    return [severity, ...extendRuleOptions(options, extra)];
}
