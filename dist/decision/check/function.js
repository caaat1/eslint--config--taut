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
function isOn(entry) {
    const [severity] = Array.isArray(entry) ? entry : [entry];
    return severity !== undefined && severity !== 0 && severity !== 'off';
}
function findUnowned(decision, files, withIt, withoutIt) {
    if (decision.kind !== 'handover') {
        return [];
    }
    return files.flatMap((file, index) => {
        const handedOver = isOn(withoutIt[index]?.[decision.rule]) &&
            !isOn(withIt[index]?.[decision.rule]);
        const owned = isOn(withIt[index]?.[decision.by]);
        return handedOver && !owned ? [{ decision, file }] : [];
    });
}
function isSuperseded(owned, index) {
    const current = owned[index];
    if (current === undefined) {
        return false;
    }
    return owned
        .slice(index + 1)
        .some(({ decision, owner }) => owner !== current.owner && decision.rule === current.decision.rule);
}
export async function checkDecision(subject) {
    const { actual, cwd, files } = subject;
    const [expected, found] = await Promise.all([
        readEach(expect(cwd, subject), files),
        readEach(actual, files),
    ]);
    const undecided = files.flatMap((file, index) => compareRules(expected[index] ?? {}, found[index] ?? {}).map((difference) => ({ difference, file })));
    const owned = [
        ...subject.layer.flatMap((each, owner) => each.decision.map((decision) => ({ decision, owner }))),
        ...subject.decision.map((decision) => ({
            decision,
            owner: subject.layer.length,
        })),
    ];
    const every = owned.map(({ decision }) => decision);
    const rest = await Promise.all(every.map(async (decision) => readEach(expect(cwd, without(subject, decision)), files)));
    return {
        stale: every.filter((_decision, index) => isDeepStrictEqual(rest[index], expected) && !isSuperseded(owned, index)),
        undecided,
        unowned: every.flatMap((decision, index) => findUnowned(decision, files, expected, rest[index] ?? [])),
    };
}
