import { isDeepStrictEqual } from 'node:util';
import { ESLint } from 'eslint';
import { buildProjectConfig } from "../../project/config/build/function.js";
import { compareRules } from "../../rules/compare/function.js";
import { readRules } from "../../rules/read/function.js";
async function readEach(options, files) {
    const eslint = new ESLint(options);
    return Promise.all(files.map(async (file) => readRules(eslint, file)));
}
function expect(cwd, declared) {
    return {
        cwd,
        overrideConfig: buildProjectConfig(declared),
        overrideConfigFile: true,
    };
}
function without({ decision, layer }, removed) {
    return {
        decision: decision.filter((each) => each !== removed),
        layer: layer.map((each) => ({
            ...each,
            decision: each.decision.filter((one) => one !== removed),
        })),
    };
}
async function isStale(subject, removed, expected) {
    const rest = await readEach(expect(subject.cwd, without(subject, removed)), subject.files);
    return isDeepStrictEqual(rest, expected);
}
export async function checkDecision(subject) {
    const { actual, cwd, files } = subject;
    const [expected, found] = await Promise.all([
        readEach(expect(cwd, subject), files),
        readEach(actual, files),
    ]);
    const undecided = files.flatMap((file, index) => compareRules(expected[index] ?? {}, found[index] ?? {}).map((difference) => ({ difference, file })));
    const every = [
        ...subject.layer.flatMap((each) => each.decision),
        ...subject.decision,
    ];
    const staleness = await Promise.all(every.map(async (decision) => isStale(subject, decision, expected)));
    return {
        stale: every.filter((_decision, index) => staleness[index] === true),
        undecided,
    };
}
