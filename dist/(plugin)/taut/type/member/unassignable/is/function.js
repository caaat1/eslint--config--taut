import { AST_NODE_TYPES } from '@typescript-eslint/utils';
export function isPluginTautTypeMemberUnassignable(member) {
    return (member.type === AST_NODE_TYPES.TSCallSignatureDeclaration ||
        member.type === AST_NODE_TYPES.TSConstructSignatureDeclaration ||
        (member.type === AST_NODE_TYPES.TSMethodSignature && member.kind === 'get'));
}
