import { decisionConventionReasonMixed, decisionConventionReasonStrictest, decisionConventionReasonStyle, } from "../../(decision)/convention/(reason)/index.js";
import { fileCode } from "../../(file)/code/const.js";
import { extendRuleEntry } from "../../rule/entry/extend/function.js";
import { coreBaseline } from "../baseline/const.js";
const decided = '2026-11-15';
function readBaselineEntry(rule) {
    const entry = coreBaseline.rules?.[rule];
    if (entry === undefined) {
        throw new Error(`${rule}: not in the baseline`);
    }
    return entry;
}
function convention(rule, ...options) {
    return { kind: 'convention', options, rule };
}
function measure(rule, ...options) {
    return {
        decided,
        kind: 'measure',
        options,
        reason: "ESLint's default, to revisit on the fresh codebase",
        rule,
    };
}
function policy(rule, ...options) {
    return {
        decided,
        kind: 'policy',
        options,
        reason: 'a project lists its own',
        rule,
    };
}
const byKind = {
    convention: [
        convention('arrow-body-style', 'as-needed'),
        convention('capitalized-comments', 'always', {
            ignoreConsecutiveComments: false,
            ignoreInlineComments: false,
        }),
        convention('consistent-this', 'that'),
        convention('dot-notation', { allowKeywords: true }),
        {
            ...convention('func-style', 'declaration', {
                allowArrowFunctions: false,
                allowTypeAnnotation: true,
            }),
            decided: '2026-11-16',
            reason: `${decisionConventionReasonStyle.reason}; arrows stay only for a ` +
                'variable typed as a whole function, which a declaration cannot ' +
                'express',
        },
        {
            ...convention('grouped-accessor-pairs', 'getBeforeSet', {
                enforceForTSTypes: true,
            }),
            ...decisionConventionReasonMixed,
        },
        convention('init-declarations', 'always'),
        {
            ...convention('logical-assignment-operators', 'always', {
                enforceForIfStatements: true,
            }),
            ...decisionConventionReasonStrictest,
        },
        convention('object-shorthand', 'always', {
            avoidExplicitReturnArrows: false,
            avoidQuotes: false,
            ignoreConstructors: false,
        }),
        { ...convention('one-var', 'never'), ...decisionConventionReasonStyle },
        convention('operator-assignment', 'always'),
        {
            ...convention('require-unicode-regexp', { requireFlag: 'v' }),
            ...decisionConventionReasonStrictest,
        },
        convention('sort-imports', {
            allowSeparatedGroups: false,
            ignoreCase: false,
            ignoreDeclarationSort: false,
            ignoreMemberSort: false,
            memberSyntaxSortOrder: ['none', 'all', 'multiple', 'single'],
        }),
        convention('sort-keys', 'asc', {
            allowLineSeparatedGroups: false,
            caseSensitive: true,
            ignoreComputedKeys: false,
            minKeys: 2,
            natural: false,
        }),
        convention('strict', 'safe'),
        convention('unicode-bom', 'never'),
        convention('yoda', 'never', { exceptRange: false, onlyEquality: false }),
    ],
    measure: [
        measure('complexity', { max: 20 }),
        measure('id-length', {
            exceptionPatterns: [],
            exceptions: [],
            min: 2,
            properties: 'always',
        }),
        measure('max-classes-per-file', { ignoreExpressions: false, max: 1 }),
        measure('max-depth', { max: 4 }),
        measure('max-lines', { max: 300 }),
        measure('max-lines-per-function', { max: 50 }),
        measure('max-nested-callbacks', { max: 10 }),
        measure('max-params', { max: 3 }),
        measure('max-statements', { max: 10 }),
    ],
    policy: [
        policy('id-denylist'),
        policy('id-match'),
        policy('no-restricted-exports'),
        policy('no-restricted-globals'),
        policy('no-restricted-imports'),
        policy('no-restricted-properties'),
        policy('no-restricted-syntax'),
        policy('no-warning-comments', {
            location: 'anywhere',
            terms: ['todo', 'fixme', 'xxx'],
        }),
        policy('preserve-caught-error', {
            errorClassNames: [],
            requireCatchParameter: true,
        }),
    ],
    relaxation: [
        {
            decided: '2026-11-24',
            entry: extendRuleEntry(readBaselineEntry('accessor-pairs'), {
                getWithoutSet: false,
            }),
            kind: 'relaxation',
            lesson: 'a pair rule guards the half that misleads: a value written that ' +
                'nobody can read back',
            reason: 'a getter alone is how a read-only property is written; a setter ' +
                'without a getter is still reported',
            rule: 'accessor-pairs',
        },
        {
            decided: '2026-11-23',
            entry: extendRuleEntry(readBaselineEntry('no-magic-numbers'), {
                detectObjects: false,
                ignore: [-1, 0, 1],
            }),
            kind: 'relaxation',
            lesson: 'a name earns its place where it says more than the number',
            reason: 'a number given to an option is named by its key, such as max, ' +
                'minKeys or since; and -1, 0 and 1 in code are the language’s own ' +
                'idioms: empty, the last item, the next index',
            rule: 'no-magic-numbers',
        },
    ],
};
export const coreDecision = Object.values(byKind)
    .flat()
    .map((decision) => ({ ...decision, files: decision.files ?? [...fileCode] }));
