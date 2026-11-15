function isRulesRecord(value) {
    return typeof value === 'object' && value !== null;
}
export async function readRules(eslint, file) {
    const config = await eslint.calculateConfigForFile(file);
    if (typeof config !== 'object' || config === null || !('rules' in config)) {
        return {};
    }
    return isRulesRecord(config.rules) ? config.rules : {};
}
