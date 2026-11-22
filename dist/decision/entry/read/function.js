export function readDecisionEntry(decision) {
    if (decision.kind === 'handover') {
        return 'off';
    }
    return 'entry' in decision ? decision.entry : ['error', ...decision.options];
}
