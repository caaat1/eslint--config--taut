export function splitRuleEntry(entry) {
    if (typeof entry === 'object') {
        return entry;
    }
    return [entry];
}
