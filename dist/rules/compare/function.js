import { isDeepStrictEqual } from 'node:util';
import { splitRuleEntry } from "../../rule/entry/split/function.js";
const severities = { error: 2, off: 0, warn: 1 };
function readSeverity(level) {
    if (typeof level === 'string') {
        return severities[level];
    }
    return level;
}
function normalize(entry) {
    if (entry === undefined) {
        return [0];
    }
    const [level, ...options] = splitRuleEntry(entry);
    const severity = readSeverity(level);
    if (severity === 0) {
        return [0];
    }
    return [severity, ...options];
}
export function compareRules(expected, actual) {
    const ids = new Set([...Object.keys(expected), ...Object.keys(actual)]);
    return [...ids]
        .toSorted((left, right) => left.localeCompare(right))
        .flatMap((rule) => {
        const want = expected[rule] ?? 'off';
        const have = actual[rule] ?? 'off';
        if (isDeepStrictEqual(normalize(want), normalize(have))) {
            return [];
        }
        return [{ actual: have, expected: want, rule }];
    });
}
