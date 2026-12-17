import { AST_NODE_TYPES, type TSESTree } from '@typescript-eslint/utils'

export function isPluginTautTypeReadonlyWrapper(
  node: TSESTree.TSTypeReference
): boolean {
  return (
    node.typeName.type === AST_NODE_TYPES.Identifier &&
    node.typeName.name === 'Readonly' &&
    node.typeArguments?.params.length === 1
  )
}
