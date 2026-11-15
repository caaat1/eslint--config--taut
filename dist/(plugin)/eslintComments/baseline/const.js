import plugin from '@eslint-community/eslint-plugin-eslint-comments';
export const pluginEslintCommentsBaseline = {
    linterOptions: {
        reportUnusedDisableDirectives: 'error',
        reportUnusedInlineConfigs: 'error',
    },
    name: 'taut/baseline/eslint-comments',
    plugins: { '@eslint-community/eslint-comments': plugin },
    rules: {
        '@eslint-community/eslint-comments/disable-enable-pair': [
            'error',
            { allowWholeFile: false },
        ],
        '@eslint-community/eslint-comments/no-aggregating-enable': 'error',
        '@eslint-community/eslint-comments/no-duplicate-disable': 'error',
        '@eslint-community/eslint-comments/no-restricted-disable': 'error',
        '@eslint-community/eslint-comments/no-unlimited-disable': 'error',
        '@eslint-community/eslint-comments/no-unused-disable': 'error',
        '@eslint-community/eslint-comments/no-unused-enable': 'error',
        '@eslint-community/eslint-comments/no-use': ['error', { allow: [] }],
        '@eslint-community/eslint-comments/require-description': [
            'error',
            { ignore: [] },
        ],
    },
};
