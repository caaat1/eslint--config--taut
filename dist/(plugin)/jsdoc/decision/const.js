import { fileCodeJs } from "../../../(file)/(code)/js/const.js";
import { fileCode } from "../../../(file)/code/const.js";
import { extendRuleEntry } from "../../../rule/entry/extend/function.js";
import { pluginTypescriptEslintFile } from "../../typescriptEslint/file/const.js";
import { pluginJsdocBaseline } from "../baseline/const.js";
import { pluginJsdocNamespace } from "../namespace/const.js";
const decided = '2026-11-18';
const prefix = `${pluginJsdocNamespace}/`;
function convention(rule, ...options) {
    return { kind: 'convention', options, rule: `${prefix}${rule}` };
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
    const entry = pluginJsdocBaseline.rules?.[`${prefix}${rule}`];
    if (entry === undefined) {
        throw new Error(`${rule}: not in the baseline`);
    }
    return entry;
}
const typeInCode = {
    lesson: 'where the language holds a fact, a comment must not repeat it',
    reason: 'TypeScript code carries the types; a JSDoc copy would repeat them ' +
        'and drift, and no-types forbids it',
};
const byKind = {
    convention: [
        convention('check-line-alignment', 'never', {
            preserveMainDescriptionPostDelimiter: false,
        }),
        convention('escape-inline-tags', {
            allowedInlineTags: [],
            enableFixer: false,
            fixType: 'backslash',
        }),
        convention('multiline-blocks', {
            noFinalLineText: true,
            noMultilineBlocks: false,
            noSingleLineBlocks: true,
            noZeroLineText: true,
            singleLineTags: [],
        }),
        convention('normalize-see-links', {
            canonicalForm: 'pipe',
            enableFixer: true,
            wrapBareUrls: true,
        }),
        convention('prefer-import-tag', {
            enableFixer: true,
            exemptTypedefs: false,
            outputType: 'named-import',
        }),
        convention('require-asterisk-prefix', 'always'),
        convention('require-description', {
            checkConstructors: true,
            checkGetters: true,
            checkSetters: true,
            contexts: ['any'],
            descriptionStyle: 'body',
            exemptedBy: [],
        }),
        convention('sort-tags', {
            alphabetizeExtras: true,
            linesBetween: 0,
            reportIntraTagGroupSpacing: true,
            reportTagGroupSpacing: true,
        }),
        convention('tag-lines', 'never', { endLines: 0, startLines: 1 }),
        convention('text-escaping', { escapeHTML: true, escapeMarkdown: false }),
        convention('ts-method-signature-style', 'property', { enableFixer: true }),
        convention('type-formatting', {
            arrayBrackets: 'square',
            methodQuotes: 'single',
            objectFieldSeparator: 'comma',
            objectTypeBracketSpacing: ' ',
            stringQuotes: 'single',
        }),
    ],
    policy: [
        policy('match-name', { match: [] }),
        policy('no-missing-syntax', { contexts: [] }),
        policy('no-restricted-syntax', { contexts: [] }),
        policy('require-tags', { tags: [] }),
    ],
    relaxation: [
        ...['require-file-overview', 'require-jsdoc'].map((rule) => ({
            decided: '2026-11-24',
            entry: 'off',
            kind: 'relaxation',
            lesson: 'a presence rule counts comments; the house counts what a ' +
                'comment adds',
            reason: 'the house writes no comment unless a constraint is invisible in ' +
                'the code; a doc block on every declaration and an overview on ' +
                'every file would restate what the names and types say, and ' +
                'drift from them',
            rule: `${prefix}${rule}`,
        })),
        {
            decided,
            entry: 'off',
            kind: 'relaxation',
            lesson: 'a rule can be dead without its metadata saying so; read ' +
                'what it reports',
            reason: 'on ESLint 8 and later the rule only reports that it does not ' +
                'work; its replacement is the plugin’s processor for `@example` ' +
                'code',
            rule: `${prefix}check-examples`,
        },
        ...['require-param-type', 'require-returns-type'].map((rule) => ({
            ...typeInCode,
            decided,
            entry: 'off',
            files: [...pluginTypescriptEslintFile],
            kind: 'relaxation',
            rule: `${prefix}${rule}`,
        })),
        {
            decided,
            entry: 'off',
            files: [...fileCodeJs],
            kind: 'relaxation',
            lesson: 'a rule written for one language can forbid what another ' +
                'depends on',
            reason: 'in JavaScript, JSDoc types are the only types the checker reads; ' +
                'no-types would forbid them while require-param-type demands them',
            rule: `${prefix}no-types`,
        },
        {
            decided,
            entry: 'off',
            files: [...fileCodeJs],
            kind: 'relaxation',
            lesson: 'a rule that cannot see what it checks is off in all but name',
            reason: 'the rule needs type information, which JS files lack under ' +
                'ESLint’s own parser; on them it only prints a warning and checks ' +
                'nothing',
            rule: `${prefix}no-unnecessary-type-assertion`,
        },
        {
            decided,
            entry: 'off',
            kind: 'relaxation',
            lesson: 'where two plugins style the same comment, the one that ' +
                'reads its contents owns its shape',
            reason: 'JSDoc’s tools write and align the asterisk prefix; unicorn’s rule ' +
                'forbids the form the rest of the JSDoc rules check',
            rule: 'unicorn/no-asterisk-prefix-in-documentation-comments',
        },
        {
            decided,
            entry: extendRuleEntry(readBaselineEntry('require-returns'), {
                forceRequireReturn: false,
            }),
            kind: 'relaxation',
            lesson: 'a rule demanding a tag everywhere and a rule demanding it be ' +
                'true collide wherever it cannot be',
            reason: 'a function that returns nothing has no `@returns` to write; ' +
                'require-returns-check forbids the tag there, and TypeScript files ' +
                'cannot mark it void',
            rule: `${prefix}require-returns`,
        },
        {
            decided,
            entry: extendRuleEntry(readBaselineEntry('lines-before-block'), {
                checkBlockStarts: false,
            }),
            kind: 'relaxation',
            lesson: 'a lint rule about layout must agree with the formatter, ' +
                'which has the last word on whitespace',
            reason: 'Prettier, the house formatter, removes a blank line at the start ' +
                'of a block; the option demands exactly that line',
            rule: `${prefix}lines-before-block`,
        },
        {
            decided,
            entry: extendRuleEntry(readBaselineEntry('no-undefined-types'), {
                checkUsedTypedefs: false,
            }),
            kind: 'relaxation',
            lesson: 'a rule’s bug is a conflict too; record it with a tripwire ' +
                'for the fix',
            reason: 'the option counts every `@param` as a typedef, so each documented ' +
                'parameter reports as unused; require-param demands those tags',
            rule: `${prefix}no-undefined-types`,
        },
        {
            decided,
            entry: extendRuleEntry(readBaselineEntry('check-indentation'), {
                excludeTags: ['example'],
            }),
            kind: 'relaxation',
            lesson: 'a rule about a comment’s layout must leave the code inside ' +
                'it to the code’s own rules',
            reason: 'example code keeps its own indentation; with none allowed, an ' +
                'example cannot show a block, while require-example demands ' +
                'examples everywhere',
            rule: `${prefix}check-indentation`,
        },
        {
            decided,
            entry: extendRuleEntry(readBaselineEntry('check-tag-names'), {
                typed: false,
            }),
            files: [...fileCodeJs],
            kind: 'relaxation',
            lesson: 'the same tag can be noise in one language and the only ' +
                'carrier of a fact in another',
            reason: 'in JavaScript these tags are the type system TypeScript reads; ' +
                '`typed` forbids them as redundant, as they are only in TypeScript',
            rule: `${prefix}check-tag-names`,
        },
        {
            decided,
            entry: extendRuleEntry(readBaselineEntry('require-hyphen-before-param-description'), { tags: { property: 'always', template: 'always' } }),
            kind: 'relaxation',
            lesson: 'a separator belongs only where there is something to separate',
            reason: 'a hyphen separates a name from its text; on tags without a name ' +
                'it starts the text instead, which match-description rejects and ' +
                'example code cannot hold',
            rule: `${prefix}require-hyphen-before-param-description`,
        },
    ],
};
export const pluginJsdocDecision = Object.values(byKind)
    .flat()
    .map((decision) => ({ ...decision, files: decision.files ?? [...fileCode] }));
