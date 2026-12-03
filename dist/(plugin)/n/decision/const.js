import { decisionConventionReasonStyle } from "../../../(decision)/convention/(reason)/index.js";
import { fileCode } from "../../../(file)/code/const.js";
import { extendRuleEntry } from "../../../rule/entry/extend/function.js";
import { pluginNBaseline } from "../baseline/const.js";
import { pluginNNamespace } from "../namespace/const.js";
const decided = '2026-11-23';
const prefix = `${pluginNNamespace}/`;
const globalPreferred = [
    'buffer',
    'console',
    'crypto',
    'process',
    'text-decoder',
    'text-encoder',
    'timers',
    'url',
    'url-search-params',
];
function convention(rule, ...options) {
    return { kind: 'convention', options, rule: `${prefix}${rule}` };
}
function policy({ options, reason, rule, }) {
    return { decided, kind: 'policy', options, reason, rule: `${prefix}${rule}` };
}
function readBaselineEntry(rule) {
    const entry = pluginNBaseline.rules?.[rule];
    if (entry === undefined) {
        throw new Error(`${rule}: not in the baseline`);
    }
    return entry;
}
const byKind = {
    convention: [
        ...globalPreferred.map((name) => convention(`prefer-global/${name}`, 'always')),
        convention('exports-style', 'module.exports', { allowBatchAssign: false }),
        convention('file-extension-in-import', 'always'),
        {
            ...convention('handle-callback-err', '^(?:error|.+Error)$'),
            ...decisionConventionReasonStyle,
        },
    ],
    policy: [
        policy({
            options: [['callback', 'cb', 'next']],
            reason: 'the rule’s own list; a project extends it',
            rule: 'callback-return',
        }),
        policy({
            options: [],
            reason: 'a project lists its own',
            rule: 'no-restricted-import',
        }),
        policy({
            options: [],
            reason: 'a project lists its own',
            rule: 'no-restricted-require',
        }),
    ],
    relaxation: [
        {
            decided,
            entry: extendRuleEntry(readBaselineEntry(`${prefix}no-top-level-await`), {
                ignoreBin: true,
            }),
            kind: 'relaxation',
            lesson: 'a rule’s reason sets its reach: where its danger cannot happen, ' +
                'it only blocks what another rule demands',
            reason: 'the rule guards against `require()` of a module with top-level ' +
                'await, which throws (`ERR_REQUIRE_ASYNC_MODULE`); an executable ' +
                'is run, never required, and unicorn’s prefer-top-level-await asks ' +
                'for top-level await there, while every other form is reported',
            rule: `${prefix}no-top-level-await`,
        },
    ],
};
export const pluginNDecision = Object.values(byKind)
    .flat()
    .map((decision) => ({ ...decision, files: decision.files ?? [...fileCode] }));
