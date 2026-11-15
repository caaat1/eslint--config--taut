import { buildProjectConfig } from "../config/build/function.js";
export function buildProject(subject) {
    return {
        config: buildProjectConfig(subject),
        decision: subject.decision,
        layer: subject.layer,
    };
}
