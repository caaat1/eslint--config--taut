import { buildDecisionConfig } from "../../../decision/config/build/function.js";
import { buildLayer } from "../../../layer/build/function.js";
export function buildProjectConfig({ decision, layer, }) {
    return [...layer.flatMap(buildLayer), ...decision.map(buildDecisionConfig)];
}
