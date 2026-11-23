import { isDeepStrictEqual } from 'node:util';
const severities = { error: 2, off: 0, warn: 1 };
function normalize(entry) {
    if (entry === undefined) {
        return [0];
    }
    const [level, ...options] = typeof entry === 'object' ? entry : [entry];
    const severity = typeof level === 'string' ? severities[level] : level;
    return severity === 0 ? [0] : [severity, ...options];
}
export function compareRules(expected, actual) {
    const ids = new Set([...Object.keys(expected), ...Object.keys(actual)]);
    return [...ids]
        .toSorted((left, right) => left.localeCompare(right))
        .flatMap((rule) => {
        const want = expected[rule] ?? 'off';
        const have = actual[rule] ?? 'off';
        return isDeepStrictEqual(normalize(want), normalize(have))
            ? []
            : [{ actual: have, expected: want, rule }];
    });
}
