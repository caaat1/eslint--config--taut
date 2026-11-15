import { buildDecisionConfig } from "../../decision/config/build/function.js";
export function buildProject({ decision, layer, }) {
    const baseline = layer.flatMap((each) => each.baseline);
    const decided = [...layer.flatMap((each) => each.decision), ...decision];
    return {
        baseline,
        config: [...baseline, ...decided.map(buildDecisionConfig)],
        decision: decided,
    };
}
