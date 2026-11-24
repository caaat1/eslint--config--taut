function describeScope(files) {
    if (files === undefined) {
        return '';
    }
    return ` (${files.join(', ')})`;
}
function describeStale(decision) {
    const scope = describeScope(decision.files);
    return `  ${decision.kind} of ${decision.rule}${scope}: changes nothing`;
}
function describeUndecided({ check }) {
    const byChange = Map.groupBy(check.undecided, ({ difference }) => JSON.stringify([difference.rule, difference.expected, difference.actual]));
    return byChange
        .values()
        .flatMap((group) => {
        const [first] = group;
        if (first === undefined) {
            return [];
        }
        const { difference: { actual, expected, rule }, } = first;
        const files = group.map(({ file }) => file).join(', ');
        return [
            `  ${rule}: expected ${JSON.stringify(expected)}, ` +
                `found ${JSON.stringify(actual)} in ${String(group.length)} ` +
                `file(s): ${files}`,
        ];
    })
        .toArray();
}
function describeUnowned({ check }) {
    const byHandover = Map.groupBy(check.unowned, ({ decision }) => decision);
    return [...byHandover].map(([decision, group]) => {
        const files = group.map(({ file }) => file).join(', ');
        return (`  ${decision.rule} is handed over to ${decision.by}, which is off ` +
            `in ${String(group.length)} file(s): ${files}`);
    });
}
function describeSection(title, body) {
    if (body.length === 0) {
        return [];
    }
    return [title, ...body];
}
function describeClean({ check }) {
    const failures = check.undecided.length + check.stale.length + check.unowned.length;
    if (failures > 0) {
        return [];
    }
    return ['every change is decided, no record is stale'];
}
export function formatProjectCheck(result) {
    const { check, configFile, files } = result;
    const lines = [
        `taut-check: ${configFile}, ${String(files.length)} file(s) checked`,
        ...describeSection('undecided:', describeUndecided(result)),
        ...describeSection('stale:', check.stale.map((stale) => describeStale(stale))),
        ...describeSection('unowned:', describeUnowned(result)),
        ...describeClean(result),
    ];
    return `${lines.join('\n')}\n`;
}
