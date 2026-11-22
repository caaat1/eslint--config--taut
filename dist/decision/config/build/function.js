import { readDecisionEntry } from "../../entry/read/function.js";
export function buildDecisionConfig(decision) {
    return {
        ...(decision.files === undefined ? {} : { files: [...decision.files] }),
        name: `taut/${decision.kind}/${decision.rule}`,
        rules: { [decision.rule]: readDecisionEntry(decision) },
    };
}
