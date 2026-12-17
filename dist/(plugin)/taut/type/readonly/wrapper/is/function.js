import { AST_NODE_TYPES } from '@typescript-eslint/utils';
export function isPluginTautTypeReadonlyWrapper(node) {
    return (node.typeName.type === AST_NODE_TYPES.Identifier &&
        node.typeName.name === 'Readonly' &&
        node.typeArguments?.params.length === 1);
}
