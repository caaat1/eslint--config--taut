import { AST_NODE_TYPES, type TSESTree } from '@typescript-eslint/utils'

import type { PluginTautTypeReadonlyTarget } from '../../target/type.ts'
import { pluginTautTypeReadonlyThrough } from '../../through/const.ts'
import { isPluginTautTypeReadonlyWrapper } from '../is/function.ts'

type Step =
  | PluginTautTypeReadonlyTarget
  | TSESTree.TSIntersectionType
  | TSESTree.TSUnionType

function getNextStep(child: Step): Step | undefined {
  const { parent } = child
  if (
    parent.type === AST_NODE_TYPES.TSUnionType ||
    parent.type === AST_NODE_TYPES.TSIntersectionType
  ) {
    return parent
  }
  if (
    parent.type !== AST_NODE_TYPES.TSTypeParameterInstantiation ||
    parent.params.at(0) !== child
  ) {
    return undefined
  }
  const { parent: reference } = parent
  if (
    reference.type === AST_NODE_TYPES.TSTypeReference &&
    (isPluginTautTypeReadonlyWrapper(reference) ||
      (reference.typeName.type === AST_NODE_TYPES.Identifier &&
        pluginTautTypeReadonlyThrough.has(reference.typeName.name)))
  ) {
    return reference
  }
  return undefined
}

export function findPluginTautTypeReadonlyWrapper(
  node: PluginTautTypeReadonlyTarget
): TSESTree.TSTypeReference | undefined {
  let step = getNextStep(node)
  while (step !== undefined) {
    if (
      step.type === AST_NODE_TYPES.TSTypeReference &&
      isPluginTautTypeReadonlyWrapper(step)
    ) {
      return step
    }
    step = getNextStep(step)
  }
  return undefined
}
