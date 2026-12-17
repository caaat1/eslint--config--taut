import { AST_NODE_TYPES, type TSESTree } from '@typescript-eslint/utils'

import type { PluginTautReport } from '../../../../../report/type.ts'
import type { PluginTautRuleNoWritableTypeMemberMessageId } from '../../../messageId/type.ts'

type Report = PluginTautReport<PluginTautRuleNoWritableTypeMemberMessageId>

export function getPluginTautRuleNoWritableTypeMemberReportMember(
  member: TSESTree.TypeElement,
  text: string
): Report | undefined {
  const { range } = member
  const [start] = range
  const markReadonly: Report['suggestionList'] = [
    {
      editList: [{ range: [start, start], text: 'readonly ' }],
      messageId: 'markReadonly',
    },
  ]
  if (member.type === AST_NODE_TYPES.TSIndexSignature && !member.readonly) {
    return {
      data: {},
      editList: [],
      messageId: 'writableIndex',
      range,
      suggestionList: markReadonly,
    }
  }
  if (member.type === AST_NODE_TYPES.TSPropertySignature && !member.readonly) {
    return {
      data: {
        name: text.slice(...member.key.range),
      },
      editList: [],
      messageId: 'writableProperty',
      range,
      suggestionList: markReadonly,
    }
  }
  if (
    member.type === AST_NODE_TYPES.TSMethodSignature &&
    member.kind !== 'get'
  ) {
    return {
      data: {
        name: text.slice(...member.key.range),
      },
      editList: [],
      messageId: 'writableMethod',
      range,
      suggestionList: [],
    }
  }
  return undefined
}
