const preferGlobal = {
    options: ['always'],
    source: 'lib/util/check-prefer-global.js: only "never" turns it around',
};
export const ruleDefaultHand = {
    '@typescript-eslint/array-type': {
        options: [{ default: 'array', readonly: 'array' }],
        source: 'schema: readonly, if omitted, takes the value of default',
    },
    'capitalized-comments': {
        options: [
            'always',
            { ignoreConsecutiveComments: false, ignoreInlineComments: false },
        ],
        source: 'lib/rules/capitalized-comments.js: DEFAULTS',
    },
    'import-x/first': {
        options: ['disable-absolute-first'],
        source: 'lib/rules/first.js: only "absolute-first" turns the check on',
    },
    'jsdoc/check-line-alignment': {
        options: ['never', { preserveMainDescriptionPostDelimiter: false }],
        source: 'src/rules/checkLineAlignment.js: only "always" aligns; ' +
            'preserveMainDescriptionPostDelimiter unset reads as false',
    },
    'jsdoc/escape-inline-tags': {
        options: [
            { allowedInlineTags: [], enableFixer: false, fixType: 'backslash' },
        ],
        source: 'src/rules/escapeInlineTags.js: destructuring defaults',
    },
    'jsdoc/require-asterisk-prefix': {
        options: ['always'],
        source: 'src/rules/requireAsteriskPrefix.js: defaultRequireValue',
    },
    'jsdoc/ts-method-signature-style': {
        options: ['property', { enableFixer: true }],
        source: 'src/rules/tsMethodSignatureStyle.js: options[0] ?? "property"',
    },
    'n/exports-style': {
        options: ['module.exports', { allowBatchAssign: false }],
        source: 'lib/rules/exports-style.js: options[0] || "module.exports"; ' +
            'allowBatchAssign unset reads as false',
    },
    'n/file-extension-in-import': {
        options: ['always'],
        source: 'lib/rules/file-extension-in-import.js: options[0] || "always"',
    },
    'n/prefer-global/buffer': preferGlobal,
    'n/prefer-global/console': preferGlobal,
    'n/prefer-global/crypto': preferGlobal,
    'n/prefer-global/process': preferGlobal,
    'n/prefer-global/text-decoder': preferGlobal,
    'n/prefer-global/text-encoder': preferGlobal,
    'n/prefer-global/timers': preferGlobal,
    'n/prefer-global/url': preferGlobal,
    'n/prefer-global/url-search-params': preferGlobal,
    'object-shorthand': {
        options: [
            'always',
            {
                avoidExplicitReturnArrows: false,
                avoidQuotes: false,
                ignoreConstructors: false,
            },
        ],
        source: 'lib/rules/object-shorthand.js: each flag unset reads as false',
    },
    'regexp/sort-character-class-elements': {
        options: [{ order: ['\\s', '\\w', '\\d', '\\p', '*', '\\q', '[]'] }],
        source: 'dist/index.js: DEFAULT_ORDER',
    },
    'regexp/unicode-escape': {
        options: ['unicodeCodePointEscape'],
        source: 'dist/index.js: every option but "unicodeEscape" prefers this',
    },
};
