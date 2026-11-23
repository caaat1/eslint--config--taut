export function readDecisionEntry(decision) {
    if (decision.kind === 'handover') {
        return 'off';
    }
    if ('entry' in decision) {
        return decision.entry;
    }
    return ['error', ...decision.options];
}
