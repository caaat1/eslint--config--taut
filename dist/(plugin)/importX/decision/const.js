import { decisionConventionReasonMixed, decisionConventionReasonStrictest, decisionConventionReasonStyle, } from "../../../(decision)/convention/(reason)/index.js";
import { fileCodeConfigEslint } from "../../../(file)/(code)/(config)/eslint/const.js";
import { fileCodeJsCommonJs } from "../../../(file)/(code)/(js)/commonJs/const.js";
import { fileCodeIndex } from "../../../(file)/(code)/index/const.js";
import { fileCode } from "../../../(file)/code/const.js";
import { extendRuleEntry } from "../../../rule/entry/extend/function.js";
import { pluginTypescriptEslintFile } from "../../typescriptEslint/file/const.js";
import { pluginImportXBaseline } from "../baseline/const.js";
import { pluginImportXNamespace } from "../namespace/const.js";
const decided = '2026-11-17';
const prefix = `${pluginImportXNamespace}/`;
const ruleExtraneous = `${prefix}no-extraneous-dependencies`;
function readExtraneousEntry() {
    const entry = pluginImportXBaseline.rules?.[ruleExtraneous];
    if (entry === undefined) {
        throw new Error(`${ruleExtraneous}: not in the baseline`);
    }
    return entry;
}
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
        {
            ...convention('consistent-type-specifier-style', 'prefer-inline'),
            ...decisionConventionReasonStyle,
        },
        {
            ...convention('extensions', 'always', {
                checkTypeImports: true,
                ignorePackages: true,
            }),
            ...decisionConventionReasonStrictest,
        },
        convention('first', 'disable-absolute-first'),
        {
            ...convention('newline-after-import', {
                considerComments: true,
                count: 1,
                exactCount: true,
            }),
            ...decisionConventionReasonStrictest,
        },
        {
            ...convention('no-duplicates', {
                considerQueryString: true,
                'prefer-inline': true,
            }),
            ...decisionConventionReasonMixed,
        },
    ],
    handover: [
        {
            by: '@typescript-eslint/consistent-type-imports',
            decided,
            files: [...pluginTypescriptEslintFile],
            kind: 'handover',
            reason: 'type-import style has one owner in TypeScript: consistent-type-' +
                'imports with no-import-type-side-effects writes the house’s ' +
                'hybrid, inline when mixed, top-level when types only',
            rule: `${prefix}consistent-type-specifier-style`,
        },
    ],
    measure: [
        measure('avoid-barrel-files', {
            amountOfExportsToConsiderModuleAsBarrel: 3,
        }),
        measure('avoid-importing-barrel-files', {
            allowList: [],
            amountOfExportsToConsiderModuleAsBarrel: 3,
            maxModuleGraphSizeAllowed: 20,
        }),
        measure('max-dependencies', { ignoreTypeImports: false, max: 10 }),
        {
            decided: '2026-11-24',
            files: [...pluginTypescriptEslintFile],
            kind: 'measure',
            options: [{ ignoreTypeImports: true, max: 10 }],
            reason: 'type imports erase at build and the house writes one type per ' +
                'file, so they count granularity, not coupling; TypeScript files ' +
                'only, as the rule then counts nothing in JavaScript, whose parser ' +
                'marks no import kind',
            rule: `${prefix}max-dependencies`,
        },
    ],
    policy: [
        policy('no-restricted-paths'),
        policy('prefer-namespace-import', { patterns: [] }),
    ],
    relaxation: [
        {
            decided: '2026-11-24',
            entry: ['error', { commonjs: false }],
            files: fileCode.filter((glob) => !fileCodeJsCommonJs.includes(glob)),
            kind: 'relaxation',
            lesson: 'a check that crashes on code it should pass over reports itself, ' +
                'not the code; keep it where it has something to check',
            reason: 'import-x 4.18.1 resolves the first argument of every destructured ' +
                'call before it sees whether the call is require, and a non-literal ' +
                'argument crashes the resolver; only a CommonJS file can call require',
            rule: `${prefix}named`,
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
            rule: `${prefix}avoid-barrel-files`,
        },
        {
            decided,
            entry: 'off',
            kind: 'relaxation',
            lesson: 'a rule that is on but cannot check is a ticked box guarding ' +
                'nothing; record it off, and let a test say when it works again',
            reason: 'inert under ESLint 10: it relies on the FileEnumerator API that ' +
                'ESLint removed, checks nothing and warns on every run',
            rule: `${prefix}no-unused-modules`,
        },
        {
            decided,
            entry: 'off',
            kind: 'relaxation',
            lesson: 'two rules that forbid the only two ways to export leave a module ' +
                'mute; the house’s style decides which one goes',
            reason: 'the house exports by name: names stay fixed at the source, and ' +
                'TypeScript exports type aliases only by name',
            rule: `${prefix}no-named-export`,
        },
        {
            decided: '2026-11-24',
            entry: 'off',
            files: [...fileCodeConfigEslint],
            kind: 'relaxation',
            lesson: 'a file another tool loads takes the export form that tool reads',
            reason: 'ESLint reads a project’s config from its default export',
            rule: `${prefix}no-default-export`,
        },
        {
            decided,
            entry: 'off',
            kind: 'relaxation',
            lesson: 'a preference for default exports and a ban on them cannot both ' +
                'hold; the ban serves the named-export style',
            reason: 'it asks for default exports, which no-default-export forbids in ' +
                'the house’s named-export style',
            rule: `${prefix}prefer-default-export`,
        },
        {
            decided,
            entry: 'off',
            kind: 'relaxation',
            lesson: 'a rule written for bundler-style resolution can contradict the ' +
                'runtime itself; check a rule’s assumptions against the platform',
            reason: 'it accepts only folder imports, which Node’s ES modules do not ' +
                'resolve and the extensions convention forbids, so no file could ' +
                'import from another folder',
            rule: `${prefix}no-internal-modules`,
        },
        {
            decided: '2026-11-23',
            entry: 'off',
            kind: 'relaxation',
            lesson: 'a rule that prescribes a tree argues with a design that is a graph ' +
                'on purpose; the design decides',
            reason: 'the house grammar puts a shared entity above the kinds that use it, ' +
                'so a kind imports upward by design; the rule reports any import ' +
                'that resolves to a parent folder, however spelled, which would ' +
                'leave the grammar no way to share',
            rule: `${prefix}no-relative-parent-imports`,
        },
        {
            decided: '2026-11-23',
            entry: extendRuleEntry(readExtraneousEntry(), {
                peerDependencies: true,
            }),
            kind: 'relaxation',
            lesson: 'a dependency rule must know who installs what: the package its ' +
                'dependencies, the consumer its peers',
            reason: 'a peer dependency is one the consumer installs for the package to ' +
                'use; importing it is why it is declared',
            rule: ruleExtraneous,
        },
        {
            decided: '2026-11-24',
            entry: extendRuleEntry(readExtraneousEntry(), {
                devDependencies: true,
                peerDependencies: true,
            }),
            files: [...fileCodeConfigEslint],
            kind: 'relaxation',
            lesson: 'a dependency rule asks who will run the file; for a tool’s ' +
                'config, that is the developer',
            reason: 'ESLint loads a project’s config only where the project is ' +
                'developed, so its devDependencies are installed',
            rule: ruleExtraneous,
        },
    ],
};
export const pluginImportXDecision = Object.values(byKind)
    .flat()
    .map((decision) => ({ ...decision, files: decision.files ?? [...fileCode] }));
