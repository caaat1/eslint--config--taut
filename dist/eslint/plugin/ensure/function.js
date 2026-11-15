function isEslintPlugin(value) {
    return (typeof value === 'object' &&
        value !== null &&
        'rules' in value &&
        typeof value.rules === 'object' &&
        value.rules !== null);
}
export function ensureEslintPlugin(value) {
    if (!isEslintPlugin(value)) {
        throw new TypeError('not an ESLint plugin: it has no rules object');
    }
    return value;
}
