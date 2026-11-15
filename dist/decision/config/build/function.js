export function buildDecisionConfig(decision) {
    const entry = 'entry' in decision ? decision.entry : ['error', ...decision.options];
    return {
        ...(decision.files === undefined ? {} : { files: [...decision.files] }),
        name: `taut/${decision.kind}/${decision.rule}`,
        rules: { [decision.rule]: entry },
    };
}
