const everyRule = '(every rule)';
function listRule(disable) {
    if (disable.rule.length === 0) {
        return [everyRule];
    }
    return disable.rule;
}
function describeReason(reason) {
    if (reason === '') {
        return '(no reason)';
    }
    return reason;
}
function describeRule(rule, entries) {
    return [
        `  ${rule} (${String(entries.length)}):`,
        ...entries.map(({ disable }) => {
            const place = `${disable.file}:${String(disable.line)}`;
            return `    ${place} ${describeReason(disable.reason)}`;
        }),
    ];
}
export function formatProjectDisable(list) {
    if (list.length === 0) {
        return 'inline disables: none\n';
    }
    const byRule = Map.groupBy(list.flatMap((disable) => listRule(disable).map((rule) => ({ disable, rule }))), ({ rule }) => rule);
    const rules = byRule
        .keys()
        .toArray()
        .toSorted((left, right) => left.localeCompare(right));
    const lines = [
        `inline disables: ${String(list.length)}`,
        ...rules.flatMap((rule) => describeRule(rule, byRule.get(rule) ?? [])),
    ];
    return `${lines.join('\n')}\n`;
}
