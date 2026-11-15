export const pluginTypescriptEslintReplacement = {
    'class-methods-use-this': {
        base: 'class-methods-use-this',
        extra: { ignoreClassesThatImplementAnInterface: false },
    },
    'consistent-return': { base: 'consistent-return' },
    'default-param-last': { base: 'default-param-last' },
    'dot-notation': {
        base: 'dot-notation',
        extra: {
            allowIndexSignaturePropertyAccess: false,
            allowPrivateClassPropertyAccess: false,
            allowProtectedClassPropertyAccess: false,
        },
    },
    'init-declarations': { base: 'init-declarations' },
    'max-params': { base: 'max-params' },
    'no-array-constructor': { base: 'no-array-constructor' },
    'no-dupe-class-members': { base: 'no-dupe-class-members' },
    'no-empty-function': { base: 'no-empty-function' },
    'no-implied-eval': { base: 'no-implied-eval' },
    'no-invalid-this': { base: 'no-invalid-this' },
    'no-magic-numbers': { base: 'no-magic-numbers' },
    'no-redeclare': {
        base: 'no-redeclare',
        extra: { ignoreDeclarationMerge: false },
    },
    'no-shadow': { base: 'no-shadow' },
    'no-unused-expressions': { base: 'no-unused-expressions' },
    'no-unused-private-class-members': {
        base: 'no-unused-private-class-members',
    },
    'no-unused-vars': { base: 'no-unused-vars' },
    'no-use-before-define': { base: 'no-use-before-define' },
    'no-useless-constructor': { base: 'no-useless-constructor' },
    'only-throw-error': {
        base: 'no-throw-literal',
        extra: {
            allow: [],
            allowRethrowing: false,
            allowThrowingAny: false,
            allowThrowingUnknown: false,
        },
    },
    'prefer-destructuring': {
        base: 'prefer-destructuring',
        extra: { enforceForDeclarationWithTypeAnnotation: true },
    },
    'prefer-promise-reject-errors': {
        base: 'prefer-promise-reject-errors',
        extra: { allow: [], allowThrowingAny: false, allowThrowingUnknown: false },
    },
    'require-await': { base: 'require-await' },
};
