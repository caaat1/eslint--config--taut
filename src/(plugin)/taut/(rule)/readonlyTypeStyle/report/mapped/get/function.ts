import type { TSESTree } from '@typescript-eslint/utils'

import type { PluginTautReport } from '../../../../../report/type.ts'
import { findPluginTautTypeReadonlyModifierRange } from '../../../../../type/readonly/modifier/range/find/function.ts'
import { getPluginTautTypeReadonlyWrapEdit } from '../../../../../type/readonly/wrap/edit/get/function.ts'
import { findPluginTautTypeReadonlyWrapper } from '../../../../../type/readonly/wrapper/find/function.ts'
import type { PluginTautRuleReadonlyTypeStyleMessageId } from '../../../messageId/type.ts'

type Report = PluginTautReport<PluginTautRuleReadonlyTypeStyleMessageId>

export function getPluginTautRuleReadonlyTypeStyleReportMapped(
  node: TSESTree.TSMappedType,
  text: string
): Report | undefined {
  if (node.readonly !== true && node.readonly !== '+') {
    return undefined
  }
  const range = findPluginTautTypeReadonlyModifierRange(text, node.range)
  if (range === undefined) {
    return undefined
  }
  const remove = { range, text: '' }
  if (findPluginTautTypeReadonlyWrapper(node) !== undefined) {
    return {
      data: {},
      editList: [remove],
      messageId: 'redundantKeyword',
      range,
      suggestionList: [],
    }
  }
  return {
    data: {},
    editList: [...getPluginTautTypeReadonlyWrapEdit(node.range), remove],
    messageId: 'wrap',
    range: node.range,
    suggestionList: [],
  }
}
