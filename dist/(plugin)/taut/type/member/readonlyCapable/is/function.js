import { AST_NODE_TYPES } from '@typescript-eslint/utils';
export function isPluginTautTypeMemberReadonlyCapable(member) {
    return (member.type === AST_NODE_TYPES.TSIndexSignature ||
        member.type === AST_NODE_TYPES.TSPropertySignature);
}
