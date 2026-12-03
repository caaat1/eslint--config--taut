import { isDeepStrictEqual } from 'node:util';
import { isObject } from "../../../object/is/function.js";
function isRecord(value) {
    return isObject(value) && !Array.isArray(value);
}
function findKey(record, key) {
    if (Object.hasOwn(record, key)) {
        return [record[key]];
    }
    return [];
}
function findIndex(list, index) {
    if (index < list.length) {
        return [list[index]];
    }
    return [];
}
function judgeAt(at, option, fallback) {
    if (fallback.length === 0) {
        return [{ at, verdict: 'unjudged' }];
    }
    const [value] = fallback;
    if (isRecord(option) && isRecord(value)) {
        return Object.entries(option).flatMap(([key, sub]) => judgeAt(`${at}.${key}`, sub, findKey(value, key)));
    }
    if (isRecord(option) !== isRecord(value)) {
        return [{ at, verdict: 'unjudged' }];
    }
    if (isDeepStrictEqual(option, value)) {
        return [{ at, verdict: 'same' }];
    }
    return [{ at, verdict: 'departed' }];
}
function pick(leaves, verdict) {
    return leaves.filter((leaf) => leaf.verdict === verdict).map(({ at }) => at);
}
export function judgeDecisionConvention({ defaults, options, }) {
    const leaves = options.flatMap((option, index) => judgeAt(`[${String(index)}]`, option, findIndex(defaults, index)));
    return {
        departed: pick(leaves, 'departed'),
        unjudged: pick(leaves, 'unjudged'),
    };
}
