function readEntry(decision) {
    if (decision.kind === 'handover') {
        return 'off';
    }
    return 'entry' in decision ? decision.entry : ['error', ...decision.options];
}
export function buildDecisionConfig(decision) {
    return {
        ...(decision.files === undefined ? {} : { files: [...decision.files] }),
        name: `taut/${decision.kind}/${decision.rule}`,
        rules: { [decision.rule]: readEntry(decision) },
    };
}
