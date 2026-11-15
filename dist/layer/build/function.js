import { buildDecisionConfig } from "../../decision/config/build/function.js";
export function buildLayer(baseline, decisions) {
    return [...baseline, ...decisions.map(buildDecisionConfig)];
}
