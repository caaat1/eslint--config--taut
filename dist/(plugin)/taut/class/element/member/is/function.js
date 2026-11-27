import { AST_NODE_TYPES } from '@typescript-eslint/utils';
export function isPluginTautClassElementMember(element) {
    if (element.type === AST_NODE_TYPES.MethodDefinition ||
        element.type === AST_NODE_TYPES.TSAbstractMethodDefinition) {
        return element.kind !== 'constructor';
    }
    return (element.type === AST_NODE_TYPES.PropertyDefinition ||
        element.type === AST_NODE_TYPES.TSAbstractPropertyDefinition);
}
