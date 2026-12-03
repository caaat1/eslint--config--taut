import { decisionConventionReasonStrictest } from "../../../(decision)/convention/(reason)/index.js";
import { fileCode } from "../../../(file)/code/const.js";
import { extendRuleEntry } from "../../../rule/entry/extend/function.js";
import { pluginStylisticBaseline } from "../baseline/const.js";
import { pluginStylisticMaxLenIgnorePattern } from "../max/len/ignore/pattern/const.js";
import { pluginStylisticNamespace } from "../namespace/const.js";
import { pluginStylisticPrettierRule } from "../prettier/rule/const.js";
const decided = '2026-11-22';
const prefix = `${pluginStylisticNamespace}/`;
function convention(rule, ...options) {
    return { kind: 'convention', options, rule: `${prefix}${rule}` };
}
function handover(rule) {
    return {
        by: 'prettier/prettier',
        decided,
        kind: 'handover',
        reason: 'layout has one owner: Prettier formats it, and this rule either ' +
            'repeats what Prettier prints or contradicts it',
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
function readBaselineEntry(rule) {
    const entry = pluginStylisticBaseline.rules?.[`${prefix}${rule}`];
    if (entry === undefined) {
        throw new Error(`${rule}: not in the baseline`);
    }
    return entry;
}
const byKind = {
    convention: [
        {
            ...convention('line-comment-position', {
                applyDefaultIgnorePatterns: false,
                position: 'above',
            }),
            ...decisionConventionReasonStrictest,
        },
        {
            ...convention('lines-between-class-members', 'always', {
                exceptAfterOverload: false,
                exceptAfterSingleLine: false,
            }),
            ...decisionConventionReasonStrictest,
        },
        {
            ...convention('spaced-comment', 'always', {
                block: { balanced: true, exceptions: [], markers: [] },
                line: { exceptions: [], markers: [] },
            }),
            ...decisionConventionReasonStrictest,
        },
    ],
    handover: pluginStylisticPrettierRule.map((rule) => handover(rule)),
    policy: [policy('padding-line-between-statements')],
    relaxation: [
        {
            decided,
            entry: extendRuleEntry(readBaselineEntry('lines-around-comment'), {
                afterBlockComment: false,
                afterLineComment: false,
                allowArrayStart: true,
                allowBlockStart: true,
                allowClassStart: true,
                allowEnumStart: true,
                allowInterfaceStart: true,
                allowModuleStart: true,
                allowObjectStart: true,
                allowTypeStart: true,
            }),
            kind: 'relaxation',
            lesson: 'At a block’s start: one formatter fact relaxes every rule that ' +
                'contradicts it, each in its own record. After a comment: a ' +
                'comment belongs to the code it touches; a rule that pushes code ' +
                'away from its comment breaks what the comment is for.',
            reason: 'At a block’s start: Prettier, the house formatter, removes a blank ' +
                'line at the start of a block; a comment that opens a block cannot ' +
                'have one. After a block comment: a blank line after a JSDoc block ' +
                'detaches it from what it documents, which require-jsdoc then ' +
                'reports missing; for a plain block comment it severs the comment ' +
                'from the code it explains. After a line comment: a line comment ' +
                'explains the line below it; a blank line between them severs the ' +
                'two.',
            rule: `${prefix}lines-around-comment`,
        },
        {
            decided: '2026-12-03',
            entry: extendRuleEntry(readBaselineEntry('max-len'), {
                ignorePattern: pluginStylisticMaxLenIgnorePattern,
            }),
            kind: 'relaxation',
            lesson: 'exempt what the formatter cannot break, a single token or a class ' +
                'head it keeps whole, never a line for merely being long',
            reason: 'Module paths: a module path is a single string the language will ' +
                'not split, and Prettier keeps it on the line that names it; the ' +
                'pattern exempts exactly the lines that end in one. URLs in ' +
                'comments: a URL cannot be split without breaking the link, and a ' +
                'comment has no other way to hold it. Long identifiers: a name ' +
                'derived from its path grows with the path, the house places by ' +
                'meaning and never trades placement for name length, and Prettier ' +
                'has already broken every line it could, so the only push left ' +
                'would be to shorten the name; the pattern exempts a line holding, ' +
                'in code before any string or comment, an identifier of at least ' +
                'half the print width, a length no ordinary name reaches; a run ' +
                'of letters in a string or a comment gets no pass, since the line ' +
                'can still be split around it; a probe over kelp-loom found no line ' +
                'that this threshold lets through while still too long without ' +
                'the identifier. Class heads: Prettier keeps a class head with an ' +
                'extends clause on one line up to its base’s type arguments, so a ' +
                'long base name forced an alias of the base class; the pattern ' +
                'exempts such a head, and the line that resumes one after its own ' +
                'type parameters (> extends …).',
            rule: `${prefix}max-len`,
        },
        {
            decided,
            entry: extendRuleEntry(readBaselineEntry('multiline-comment-style'), {
                checkJSDoc: false,
            }),
            kind: 'relaxation',
            lesson: 'where two plugins style the same comment, the one that reads its ' +
                'contents owns its shape',
            reason: 'with checkJSDoc, separate-lines asks for JSDoc as line comments, ' +
                'but JSDoc exists only as a block; the documentation rules could ' +
                'then find no documentation at all',
            rule: `${prefix}multiline-comment-style`,
        },
        {
            decided,
            entry: extendRuleEntry(readBaselineEntry('quotes'), {
                avoidEscape: true,
            }),
            kind: 'relaxation',
            lesson: 'a formatter’s fixed choice becomes the lint rule’s allowance',
            reason: 'Prettier writes a string in whichever quote needs fewer escapes, ' +
                'so a string holding an apostrophe gets double quotes; avoidEscape ' +
                'allows exactly that',
            rule: `${prefix}quotes`,
        },
    ],
};
export const pluginStylisticDecision = Object.values(byKind)
    .flat()
    .map((decision) => ({ ...decision, files: decision.files ?? [...fileCode] }));
