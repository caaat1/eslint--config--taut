import { fileCodeConfigEslint } from "../../../(file)/(code)/(config)/eslint/const.js";
import { fileCodeConst } from "../../../(file)/(code)/const/const.js";
import { fileCodeIndex } from "../../../(file)/(code)/index/const.js";
import { fileCode } from "../../../(file)/code/const.js";
import { booleanNamePrefix } from "../../../boolean/name/prefix/const.js";
import { extendRuleEntry } from "../../../rule/entry/extend/function.js";
import { pluginTypescriptEslintFile } from "../../typescriptEslint/file/const.js";
import { pluginUnicornBaseline } from "../baseline/const.js";
import { pluginUnicornNamespace } from "../namespace/const.js";
const decided = '2026-11-16';
const prefix = `${pluginUnicornNamespace}/`;
function convention(rule, ...options) {
    return { kind: 'convention', options, rule: `${prefix}${rule}` };
}
function measure(rule, ...options) {
    return {
        decided,
        kind: 'measure',
        options,
        reason: "the rule's default, to revisit on the fresh codebase",
        rule: `${prefix}${rule}`,
    };
}
function readBaselineEntry(rule) {
    const entry = pluginUnicornBaseline.rules?.[`${prefix}${rule}`];
    if (entry === undefined) {
        throw new Error(`${rule}: not in the baseline`);
    }
    return entry;
}
function policy(rule, ...options) {
    return {
        decided,
        kind: 'policy',
        options,
        reason: 'the rule’s own list; a project extends it',
        rule: `${prefix}${rule}`,
    };
}
const byKind = {
    convention: [
        convention('catch-error-name', { ignore: [], name: 'error' }),
        convention('class-reference-in-static-methods', {
            preferSuper: true,
            preferThis: true,
        }),
        convention('consistent-boolean-name', {
            checkArguments: 'always',
            checkFields: 'never',
            checkFunctions: 'always',
            checkMethods: 'always',
            checkVariables: 'always',
            ignore: [],
            prefixes: Object.fromEntries(booleanNamePrefix.map((word) => [word, true])),
            wrappers: {},
        }),
        convention('consistent-conditional-object-spread', 'logical'),
        convention('consistent-export-decorator-position', 'above'),
        convention('consistent-function-style', {
            callbacks: 'arrow-function',
            default: 'declaration',
            defaultExport: 'declaration',
            namedExports: 'declaration',
            namedFunctions: 'declaration',
            objectProperties: 'arrow-function',
            reassignedVariables: 'arrow-function',
            typedVariables: 'arrow-function',
        }),
        convention('consistent-json-file-read', 'string'),
        convention('default-export-style', {
            classes: 'inline',
            functions: 'inline',
        }),
        convention('dom-node-dataset', { preferAttributes: false }),
        convention('escape-case', 'uppercase'),
        convention('explicit-length-check', { 'non-zero': 'greater-than' }),
        convention('explicit-timer-delay', 'always'),
        convention('filename-case', {
            case: 'camelCase',
            checkDirectories: true,
            ignore: [],
        }),
        convention('iteration-fallback-style', 'guard'),
        convention('logical-assignment-operators', 'always', {
            enforceForIfStatements: true,
        }),
        convention('no-unnecessary-polyfills'),
        convention('number-literal-case', { hexadecimalValue: 'lowercase' }),
        convention('numeric-separators-style', {
            binary: { groupLength: 4, minimumDigits: 0 },
            hexadecimal: { groupLength: 2, minimumDigits: 0 },
            number: { groupLength: 3, minimumDigits: 5 },
            octal: { groupLength: 4, minimumDigits: 0 },
            onlyIfContainsSeparator: false,
        }),
        convention('operator-assignment', 'always'),
        convention('prefer-switch', {
            emptyDefaultCase: 'do-nothing-comment',
            minimumCases: 3,
        }),
        convention('relative-url-style', 'never'),
        convention('single-line-block-comment-style', 'multiline', { ignore: [] }),
        convention('switch-case-braces', 'always'),
        convention('text-encoding-identifier-case', { withDash: false }),
    ],
    handover: [
        {
            by: 'arrow-body-style',
            decided: '2026-11-23',
            kind: 'handover',
            reason: 'arrow-body-style as-needed owns the arrow body; unicorn’s rule ' +
                'turns a multiline value into a block, which as-needed reports, so ' +
                'the two leave such an arrow no passing form',
            rule: `${prefix}consistent-arrow-return-style`,
        },
        {
            by: '@typescript-eslint/member-ordering',
            decided,
            files: [...pluginTypescriptEslintFile],
            kind: 'handover',
            reason: 'member order has one owner in TypeScript: member-ordering holds ' +
                'the house order, finer-grained, for interfaces and type literals too',
            rule: `${prefix}consistent-class-member-order`,
        },
        {
            by: `${prefix}consistent-function-style`,
            decided: '2026-11-24',
            kind: 'handover',
            reason: 'consistent-function-style owns the form of an object property’s ' +
                'function, an arrow; a second rule on the same shape only doubles ' +
                'its reports',
            rule: `${prefix}prefer-short-arrow-method`,
        },
    ],
    measure: [
        measure('max-nested-calls', { max: 3 }),
        measure('no-unnecessary-parameters', { minimumCallCount: 2 }),
        measure('no-unreadable-array-destructuring', {
            maximumIgnoredElements: 1,
        }),
        measure('prefer-continue', {
            checkShortBodies: true,
            maximumStatements: 1,
        }),
        measure('prefer-early-return', {
            checkShortBodies: true,
            maximumStatements: 1,
        }),
        measure('prefer-includes-over-repeated-comparisons', {
            minimumComparisons: 3,
        }),
        measure('prefer-set-has', { minimumItems: 0 }),
        measure('prefer-string-repeat', { minimumRepetitions: 3 }),
        measure('try-complexity', { max: 1 }),
    ],
    policy: [
        policy('comment-content', {
            checkUniformCase: true,
            extendDefaultReplacements: true,
            ignore: [],
            replacements: {},
        }),
        policy('consistent-compound-words'),
        policy('expiring-todo-comments', {
            allowWarningComments: false,
            checkDates: true,
            checkDatesOnPullRequests: true,
            ignore: [],
            terms: ['todo', 'fixme', 'xxx'],
        }),
        policy('id-match'),
        policy('import-style', {
            checkDynamicImport: true,
            checkExportFrom: true,
            checkImport: true,
            checkRequire: true,
        }),
        policy('isolated-functions'),
        policy('name-replacements'),
        policy('no-invalid-argument-count'),
        policy('no-keyword-prefix'),
        policy('no-non-function-verb-prefix'),
        policy('prefer-array-flat', { functions: [] }),
        policy('prefer-object-from-entries', { functions: [] }),
        policy('prefer-structured-clone', { functions: [] }),
        policy('string-content', { patterns: {}, selectors: [] }),
        policy('template-indent'),
    ],
    relaxation: [
        {
            decided: '2026-11-24',
            entry: extendRuleEntry(readBaselineEntry('prefer-number-properties'), {
                checkInfinity: false,
                checkNaN: false,
            }),
            kind: 'relaxation',
            lesson: 'two rules asking for opposite spellings leave no passing form; ' +
                'each spelling has one owner',
            reason: 'prefer-global-number-constants owns NaN and Infinity, written as ' +
                'the globals; this rule keeps the functions, such as Number.isNaN ' +
                'and Number.parseInt',
            rule: `${prefix}prefer-number-properties`,
        },
        {
            decided: '2026-11-24',
            entry: 'off',
            files: [...fileCodeIndex],
            kind: 'relaxation',
            lesson: 'a rule against gathering exports has nothing to say where gathering ' +
                'them is the file’s one job',
            reason: 'the house names an entry index, and an entry gathers what its ' +
                'package or folder exports',
            rule: `${prefix}no-barrel-files`,
        },
        {
            decided: '2026-11-23',
            entry: extendRuleEntry(readBaselineEntry('no-top-level-side-effects'), {
                checkUnknownCalls: false,
            }),
            files: [...fileCodeConst, ...fileCodeConfigEslint],
            kind: 'relaxation',
            lesson: 'a rule that cannot see purity treats every call as guilty; where ' +
                'the code is pure by design, let it judge the calls it knows',
            reason: 'a const module, and a tool’s config under its fixed name, exist ' +
                'to build their value at load, from pure helpers the rule cannot ' +
                'see into; its allow list names only imported functions',
            rule: `${prefix}no-top-level-side-effects`,
        },
        {
            decided,
            entry: 'off',
            kind: 'relaxation',
            lesson: 'a rule can outlive its reason: no-undefined guards against an ES3 ' +
                'danger that ES5 and two other rules have since removed',
            reason: 'testing for undefined has three forms, each forbidden by one ' +
                'rule; this one guards a danger no-global-assign and ' +
                'no-shadow-restricted-names already close',
            rule: 'no-undefined',
        },
        {
            decided,
            entry: 'off',
            kind: 'relaxation',
            lesson: 'two rules can encode opposite styles; when they meet, the ' +
                'codebase’s convention decides, not strictness',
            reason: 'no-ternary and prefer-ternary together forbid every way to write ' +
                'a two-way choice; the house writes choices as explicit ifs',
            rule: `${prefix}prefer-ternary`,
        },
    ],
};
export const pluginUnicornDecision = Object.values(byKind)
    .flat()
    .map((decision) => ({
    ...decision,
    files: decision.files ?? [...fileCode],
}));
