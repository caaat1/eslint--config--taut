import { AST_NODE_TYPES, type TSESTree } from '@typescript-eslint/utils'

import type { PluginTautTypeMemberReadonlyCapable } from '../type.ts'

export function isPluginTautTypeMemberReadonlyCapable(
  member: TSESTree.TypeElement
): member is PluginTautTypeMemberReadonlyCapable {
  return (
    member.type === AST_NODE_TYPES.TSIndexSignature ||
    member.type === AST_NODE_TYPES.TSPropertySignature
  )
}
