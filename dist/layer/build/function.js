import { buildDecisionConfig } from "../../decision/config/build/function.js";
export function buildLayer({ baseline, decision }) {
    return [...baseline, ...decision.map((record) => buildDecisionConfig(record))];
}
