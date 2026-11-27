import type { TSESTree } from '@typescript-eslint/utils'

export type PluginTautClassElementMember =
  | TSESTree.MethodDefinition
  | TSESTree.PropertyDefinition
  | TSESTree.TSAbstractMethodDefinition
  | TSESTree.TSAbstractPropertyDefinition
