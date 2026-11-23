import { extendRuleOptions } from "../../options/extend/function.js";
import { splitRuleEntry } from "../split/function.js";
export function extendRuleEntry(entry, extra) {
    const [severity, ...options] = splitRuleEntry(entry);
    return [severity, ...extendRuleOptions(options, extra)];
}
