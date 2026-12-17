import type { TSESTree } from '@typescript-eslint/utils'

export type PluginTautTypeReadonlyTarget =
  TSESTree.TSMappedType | TSESTree.TSTypeLiteral | TSESTree.TSTypeReference
