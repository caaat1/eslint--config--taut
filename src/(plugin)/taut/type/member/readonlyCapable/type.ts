import type { TSESTree } from '@typescript-eslint/utils'

export type PluginTautTypeMemberReadonlyCapable =
  TSESTree.TSIndexSignature | TSESTree.TSPropertySignature
