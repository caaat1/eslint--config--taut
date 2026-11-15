import { isDeepStrictEqual } from 'node:util';
import { ESLint } from 'eslint';
import { compareRules } from "../../rules/compare/function.js";
import { readRules } from "../../rules/read/function.js";
import { buildDecisionConfig } from "../config/build/function.js";
async function readEach(options, files) {
    const eslint = new ESLint(options);
    return Promise.all(files.map(async (file) => readRules(eslint, file)));
}
function expect({ baseline, cwd }, decisions) {
    return {
        cwd,
        overrideConfig: [...baseline, ...decisions.map(buildDecisionConfig)],
        overrideConfigFile: true,
    };
}
async function isStale(subject, decision, expected) {
    const others = subject.decisions.filter((each) => each !== decision);
    const without = await readEach(expect(subject, others), subject.files);
    return isDeepStrictEqual(without, expected);
}
export async function checkDecision(subject) {
    const { actual, decisions, files } = subject;
    const [expected, found] = await Promise.all([
        readEach(expect(subject, decisions), files),
        readEach(actual, files),
    ]);
    const undecided = files.flatMap((file, index) => compareRules(expected[index] ?? {}, found[index] ?? {}).map((difference) => ({ difference, file })));
    const staleness = await Promise.all(decisions.map(async (decision) => isStale(subject, decision, expected)));
    return {
        stale: decisions.filter((_decision, index) => staleness[index] === true),
        undecided,
    };
}
