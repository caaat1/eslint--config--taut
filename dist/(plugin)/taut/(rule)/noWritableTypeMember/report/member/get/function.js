import { AST_NODE_TYPES } from '@typescript-eslint/utils';
export function getPluginTautRuleNoWritableTypeMemberReportMember(member, text) {
    const { range } = member;
    const [start] = range;
    const markReadonly = [
        {
            editList: [{ range: [start, start], text: 'readonly ' }],
            messageId: 'markReadonly',
        },
    ];
    if (member.type === AST_NODE_TYPES.TSIndexSignature && !member.readonly) {
        return {
            data: {},
            editList: [],
            messageId: 'writableIndex',
            range,
            suggestionList: markReadonly,
        };
    }
    if (member.type === AST_NODE_TYPES.TSPropertySignature && !member.readonly) {
        return {
            data: {
                name: text.slice(...member.key.range),
            },
            editList: [],
            messageId: 'writableProperty',
            range,
            suggestionList: markReadonly,
        };
    }
    if (member.type === AST_NODE_TYPES.TSMethodSignature &&
        member.kind !== 'get') {
        return {
            data: {
                name: text.slice(...member.key.range),
            },
            editList: [],
            messageId: 'writableMethod',
            range,
            suggestionList: [],
        };
    }
    return undefined;
}
