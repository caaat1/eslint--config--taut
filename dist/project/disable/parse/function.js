import { ConfigCommentParser } from '@eslint/plugin-kit';
const parser = new ConfigCommentParser();
export function parseProjectDisable(comment) {
    const directive = parser.parseDirective(comment);
    if (directive?.label !== 'eslint-disable-next-line') {
        return undefined;
    }
    return {
        reason: directive.justification.replaceAll(/\s+/gv, ' '),
        rule: Object.keys(parser.parseListConfig(directive.value)),
    };
}
