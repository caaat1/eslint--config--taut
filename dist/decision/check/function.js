import { isDeepStrictEqual } from 'node:util';
import { ESLint } from 'eslint';
import { buildProjectConfig } from "../../project/config/build/function.js";
import { splitRuleEntry } from "../../rule/entry/split/function.js";
import { compareRules } from "../../rules/compare/function.js";
import { readRules } from "../../rules/read/function.js";
async function readEach(options, files) {
    const eslint = new ESLint(options);
    return await Promise.all(files.map(async (file) => await readRules(eslint, file)));
}
function expect(cwd, declared) {
    return {
        cwd,
        overrideConfig: buildProjectConfig(declared),
        overrideConfigFile: true,
    };
}
function keepRule(config, rule) {
    const entry = config.rules?.[rule];
    if (entry === undefined) {
        return { ...config, rules: {} };
    }
    return { ...config, rules: { [rule]: entry } };
}
async function readRuleEach({ cwd, declared, files, rule, }) {
    const eslint = new ESLint({
        cwd,
        overrideConfig: buildProjectConfig(declared).map((config) => keepRule(config, rule)),
        overrideConfigFile: true,
    });
    return await Promise.all(files.map(async (file) => {
        const rules = await readRules(eslint, file);
        return rules[rule];
    }));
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
    if (entry === undefined) {
        return false;
    }
    const [severity] = splitRuleEntry(entry);
    return severity !== 0 && severity !== 'off';
}
function findUnowned({ decision, files, withIt, withoutIt, }) {
    if (decision.kind !== 'handover') {
        return [];
    }
    return files.flatMap((file, index) => {
        const isHandedOver = isOn(withoutIt[index]) && !isOn(withIt[index]?.[decision.rule]);
        const isOwned = isOn(withIt[index]?.[decision.by]);
        if (isHandedOver && !isOwned) {
            return { decision, file };
        }
        return [];
    });
}
function isSuperseded(owned, index) {
    const current = owned.at(index);
    if (current === undefined) {
        return false;
    }
    return owned
        .slice(index + 1)
        .some(({ decision, owner }) => owner !== current.owner && decision.rule === current.decision.rule);
}
function listOwned({ decision, layer, }) {
    return [
        ...layer.flatMap((each, owner) => each.decision.map((record) => ({ decision: record, owner }))),
        ...decision.map((record) => ({ decision: record, owner: layer.length })),
    ];
}
export async function checkDecision(subject) {
    const { actual, cwd, files } = subject;
    const [expected, found] = await Promise.all([
        readEach(expect(cwd, subject), files),
        readEach(actual, files),
    ]);
    const undecided = files.flatMap((file, index) => compareRules(expected[index] ?? {}, found[index] ?? {}).map((difference) => ({ difference, file })));
    const owned = listOwned(subject);
    const every = owned.map(({ decision }) => decision);
    const rest = await Promise.all(every.map(async (decision) => await readRuleEach({
        cwd,
        declared: without(subject, decision),
        files,
        rule: decision.rule,
    })));
    return {
        stale: every.filter((decision, index) => isDeepStrictEqual(rest[index], expected.map((rules) => rules[decision.rule])) && !isSuperseded(owned, index)),
        undecided,
        unowned: every.flatMap((decision, index) => findUnowned({
            decision,
            files,
            withIt: expected,
            withoutIt: rest[index] ?? [],
        })),
    };
}
