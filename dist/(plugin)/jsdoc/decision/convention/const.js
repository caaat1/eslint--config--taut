import { decisionConventionReasonMixed, decisionConventionReasonStrictest, decisionConventionReasonStyle, } from "../../../../(decision)/convention/(reason)/index.js";
import { pluginJsdocNamespace } from "../../namespace/const.js";
const prefix = `${pluginJsdocNamespace}/`;
function convention(rule, ...options) {
    return { kind: 'convention', options, rule: `${prefix}${rule}` };
}
export const pluginJsdocDecisionConvention = [
    convention('check-line-alignment', 'never', {
        preserveMainDescriptionPostDelimiter: false,
    }),
    convention('escape-inline-tags', {
        allowedInlineTags: [],
        enableFixer: false,
        fixType: 'backslash',
    }),
    {
        ...convention('multiline-blocks', {
            noFinalLineText: true,
            noMultilineBlocks: false,
            noSingleLineBlocks: true,
            noZeroLineText: true,
            singleLineTags: [],
        }),
        ...decisionConventionReasonStrictest,
    },
    {
        ...convention('normalize-see-links', {
            canonicalForm: 'pipe',
            enableFixer: true,
            wrapBareUrls: true,
        }),
        ...decisionConventionReasonStrictest,
    },
    {
        ...convention('prefer-import-tag', {
            enableFixer: true,
            exemptTypedefs: false,
            outputType: 'named-import',
        }),
        ...decisionConventionReasonMixed,
    },
    convention('require-asterisk-prefix', 'always'),
    {
        ...convention('require-description', {
            checkConstructors: true,
            checkGetters: true,
            checkSetters: true,
            contexts: ['any'],
            descriptionStyle: 'body',
            exemptedBy: [],
        }),
        ...decisionConventionReasonStrictest,
    },
    {
        ...convention('sort-tags', {
            alphabetizeExtras: true,
            linesBetween: 0,
            reportIntraTagGroupSpacing: true,
            reportTagGroupSpacing: true,
        }),
        ...decisionConventionReasonMixed,
    },
    {
        ...convention('tag-lines', 'never', { endLines: 0, startLines: 1 }),
        ...decisionConventionReasonStyle,
    },
    {
        ...convention('text-escaping', {
            escapeHTML: true,
            escapeMarkdown: false,
        }),
        ...decisionConventionReasonStrictest,
    },
    convention('ts-method-signature-style', 'property', { enableFixer: true }),
    {
        ...convention('type-formatting', {
            arrayBrackets: 'square',
            methodQuotes: 'single',
            objectFieldSeparator: 'comma',
            objectTypeBracketSpacing: ' ',
            stringQuotes: 'single',
        }),
        ...decisionConventionReasonStyle,
    },
];
