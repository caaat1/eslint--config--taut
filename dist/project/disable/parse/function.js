import { ConfigCommentParser } from '@eslint/plugin-kit';
export function parseProjectDisable(comment) {
    const parser = new ConfigCommentParser();
    const directive = parser.parseDirective(comment);
    if (directive?.label !== 'eslint-disable-next-line') {
        return undefined;
    }
    return {
        reason: directive.justification.replaceAll(/\s+/gv, ' '),
        rule: Object.keys(parser.parseListConfig(directive.value)),
    };
}
