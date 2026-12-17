import type { TSESTree } from '@typescript-eslint/utils'

import type { PluginTautReportEdit } from '../../../../../report/edit/type.ts'
import type { PluginTautReport } from '../../../../../report/type.ts'
import { isPluginTautTypeMemberReadonlyCapable } from '../../../../../type/member/readonlyCapable/is/function.ts'
import { isPluginTautTypeMemberUnassignable } from '../../../../../type/member/unassignable/is/function.ts'
import { findPluginTautTypeReadonlyModifierRange } from '../../../../../type/readonly/modifier/range/find/function.ts'
import { getPluginTautTypeReadonlyWrapEdit } from '../../../../../type/readonly/wrap/edit/get/function.ts'
import { findPluginTautTypeReadonlyWrapper } from '../../../../../type/readonly/wrapper/find/function.ts'
import type { PluginTautRuleReadonlyTypeStyleMessageId } from '../../../messageId/type.ts'

type Report = PluginTautReport<PluginTautRuleReadonlyTypeStyleMessageId>

function isMarked(member: TSESTree.TypeElement): boolean {
  return isPluginTautTypeMemberReadonlyCapable(member) && member.readonly
}

export function getPluginTautRuleReadonlyTypeStyleReportLiteral(
  node: TSESTree.TSTypeLiteral,
  text: string
): readonly Report[] {
  const keywordEditList: readonly PluginTautReportEdit[] = node.members
    .filter((member) => isMarked(member))
    .map(({ range }) => findPluginTautTypeReadonlyModifierRange(text, range))
    .filter((range) => range !== undefined)
    .map((range) => ({ range, text: '' }))
  if (keywordEditList.length === 0) {
    return []
  }
  if (findPluginTautTypeReadonlyWrapper(node) !== undefined) {
    return keywordEditList.map((edit) => ({
      data: {},
      editList: [edit],
      messageId: 'redundantKeyword',
      range: edit.range,
      suggestionList: [],
    }))
  }
  if (
    node.members.some(
      (member) =>
        !isMarked(member) && !isPluginTautTypeMemberUnassignable(member)
    )
  ) {
    return []
  }
  return [
    {
      data: {},
      editList: [
        ...getPluginTautTypeReadonlyWrapEdit(node.range),
        ...keywordEditList,
      ],
      messageId: 'wrap',
      range: node.range,
      suggestionList: [],
    },
  ]
}
