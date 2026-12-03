import { decisionConventionReasonStyle } from "../../../(decision)/convention/(reason)/index.js";
import { fileCodeJs } from "../../../(file)/(code)/js/const.js";
import { fileCode } from "../../../(file)/code/const.js";
import { patternNever } from "../../../(pattern)/never/const.js";
import { extendRuleEntry } from "../../../rule/entry/extend/function.js";
import { pluginTypescriptEslintFile } from "../../typescriptEslint/file/const.js";
import { pluginPerfectionistBaseline } from "../baseline/const.js";
import { pluginPerfectionistNamespace } from "../namespace/const.js";
const decided = '2026-11-18';
const prefix = `${pluginPerfectionistNamespace}/`;
const memberOrdering = '@typescript-eslint/member-ordering';
function readBaselineEntry(rule) {
    const entry = pluginPerfectionistBaseline.rules?.[`${prefix}${rule}`];
    if (entry === undefined) {
        throw new Error(`${rule}: not in the baseline`);
    }
    return entry;
}
function convention(rule, ...options) {
    return { kind: 'convention', options, rule: `${prefix}${rule}` };
}
function handover({ by, files, reason, rule, }) {
    return {
        by,
        decided,
        files: [...files],
        kind: 'handover',
        reason,
        rule: `${prefix}${rule}`,
    };
}
function policy(rule, ...options) {
    return {
        decided,
        kind: 'policy',
        options,
        reason: 'a project lists its own',
        rule: `${prefix}${rule}`,
    };
}
const byKind = {
    convention: [
        convention('sort-enums', { sortByValue: 'ifNumericEnum' }),
        convention('sort-named-exports', { groups: [], ignoreAlias: false }),
        convention('sort-named-imports', { groups: [], ignoreAlias: false }),
        {
            ...convention('sort-union-types', { groups: ['unknown', 'nullish'] }),
            ...decisionConventionReasonStyle,
        },
    ],
    handover: [
        handover({
            by: 'import-x/order',
            files: fileCode,
            reason: 'import order has one owner: import-x/order holds the order the ' +
                'house chose, groups by source included',
            rule: 'sort-imports',
        }),
        handover({
            by: memberOrdering,
            files: pluginTypescriptEslintFile,
            reason: 'class member order has one owner in TypeScript: member-ordering ' +
                'holds the house order of member kinds',
            rule: 'sort-classes',
        }),
        handover({
            by: 'unicorn/consistent-class-member-order',
            files: fileCodeJs,
            reason: 'class member order has one owner in JavaScript: unicorn’s rule ' +
                'holds the house order of member kinds',
            rule: 'sort-classes',
        }),
        handover({
            by: memberOrdering,
            files: pluginTypescriptEslintFile,
            reason: 'interface member order has one owner: member-ordering orders ' +
                'interfaces too',
            rule: 'sort-interfaces',
        }),
        handover({
            by: memberOrdering,
            files: pluginTypescriptEslintFile,
            reason: 'type literal member order has one owner: member-ordering orders ' +
                'type literals too',
            rule: 'sort-object-types',
        }),
        handover({
            by: 'sort-vars',
            files: fileCode,
            reason: 'declarator order has one owner: core’s sort-vars sorts them',
            rule: 'sort-variable-declarations',
        }),
    ],
    policy: [
        policy('sort-arrays', {
            useConfigurationIf: { allNamesMatchPattern: patternNever },
        }),
        policy('sort-constructor-parameters', {
            useConfigurationIf: { allNamesMatchPattern: patternNever },
        }),
    ],
    relaxation: [
        {
            decided,
            entry: 'off',
            kind: 'relaxation',
            lesson: 'two orders over the same sequence, one by name and one by ' +
                'meaning, leave nothing to write',
            reason: 'it orders declarations by name while no-use-before-define orders ' +
                'them by use; a declaration using one later in the alphabet fails ' +
                'one of the two in either order',
            rule: `${prefix}sort-modules`,
        },
        {
            decided,
            entry: [
                'error',
                {
                    newlinesBetween: 'ignore',
                    type: 'unsorted',
                    useConfigurationIf: { objectType: 'non-destructured' },
                },
                {
                    partitionByComputedKey: false,
                    styledComponents: true,
                    useConfigurationIf: { objectType: 'destructured' },
                    useExperimentalDependencyDetection: true,
                },
            ],
            kind: 'relaxation',
            lesson: 'where two rules share a domain, split it by what only one of ' +
                'them sees',
            reason: 'object literals have one owner, sort-keys; perfectionist keeps ' +
                'destructuring, which sort-keys does not check',
            rule: `${prefix}sort-objects`,
        },
        {
            decided: '2026-11-22',
            entry: extendRuleEntry(readBaselineEntry('sort-intersection-types'), {
                ignoreCallableTypes: true,
            }),
            kind: 'relaxation',
            lesson: 'an order that decides behaviour is not the linter’s to sort',
            reason: 'an intersection of function types acts as a set of overloads; ' +
                'where two fit a call equally, the first decides the result, so ' +
                'sorting them changes types',
            rule: `${prefix}sort-intersection-types`,
        },
    ],
};
export const pluginPerfectionistDecision = Object.values(byKind)
    .flat()
    .map((decision) => ({ ...decision, files: decision.files ?? [...fileCode] }));
