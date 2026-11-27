import { AST_NODE_TYPES, type TSESTree } from '@typescript-eslint/utils'

import type { PluginTautClassElementMember } from '../type.ts'

export function isPluginTautClassElementMember(
  element: TSESTree.ClassElement
): element is PluginTautClassElementMember {
  if (
    element.type === AST_NODE_TYPES.MethodDefinition ||
    element.type === AST_NODE_TYPES.TSAbstractMethodDefinition
  ) {
    return element.kind !== 'constructor'
  }
  return (
    element.type === AST_NODE_TYPES.PropertyDefinition ||
    element.type === AST_NODE_TYPES.TSAbstractPropertyDefinition
  )
}
