import { pluginImportXBaseline } from "../../baseline/const.js";
import { pluginImportXDecision } from "../../decision/const.js";
import { buildPluginImportXOrderDecision } from "../../order/decision/build/function.js";
export function buildPluginImportXLayer({ importOrder, }) {
    return {
        baseline: [pluginImportXBaseline],
        decision: [
            ...pluginImportXDecision,
            ...buildPluginImportXOrderDecision(importOrder),
        ],
    };
}
