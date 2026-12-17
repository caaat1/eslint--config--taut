import { AST_NODE_TYPES, type TSESTree } from '@typescript-eslint/utils'

export function isPluginTautTypeMemberUnassignable(
  member: TSESTree.TypeElement
): boolean {
  return (
    member.type === AST_NODE_TYPES.TSCallSignatureDeclaration ||
    member.type === AST_NODE_TYPES.TSConstructSignatureDeclaration ||
    (member.type === AST_NODE_TYPES.TSMethodSignature && member.kind === 'get')
  )
}
