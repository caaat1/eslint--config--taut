import { AST_NODE_TYPES, type TSESTree } from '@typescript-eslint/utils'

import type { PluginTautReportEdit } from '../../../../../report/edit/type.ts'
import type { PluginTautReport } from '../../../../../report/type.ts'
import { isPluginTautTypeMemberReadonlyCapable } from '../../../../../type/member/readonlyCapable/is/function.ts'
import { isPluginTautTypeMemberUnassignable } from '../../../../../type/member/unassignable/is/function.ts'
import { isPluginTautTypeReadonlyWrapper } from '../../../../../type/readonly/wrapper/is/function.ts'
import type { PluginTautRuleReadonlyTypeStyleMessageId } from '../../../messageId/type.ts'

type Report = PluginTautReport<PluginTautRuleReadonlyTypeStyleMessageId>

function getLiteralMarkList(
  argument: TSESTree.TSTypeLiteral
): readonly PluginTautReportEdit[] | undefined {
  if (
    argument.members.some(
      (member) =>
        !isPluginTautTypeMemberReadonlyCapable(member) &&
        !isPluginTautTypeMemberUnassignable(member)
    )
  ) {
    return undefined
  }
  return argument.members
    .filter(isPluginTautTypeMemberReadonlyCapable)
    .filter((member) => !member.readonly)
    .map(({ range }) => range)
    .map(([memberStart]) => ({
      range: [memberStart, memberStart],
      text: 'readonly ',
    }))
}

function getMappedMarkList(
  argument: TSESTree.TSMappedType,
  text: string
): readonly PluginTautReportEdit[] | undefined {
  if (argument.readonly === '-') {
    return undefined
  }
  if (argument.readonly === true || argument.readonly === '+') {
    return []
  }
  const { range } = argument
  const [start] = range
  const bracket = text.indexOf('[', start)
  return [{ range: [bracket, bracket], text: 'readonly ' }]
}

function getMarkList(
  argument: TSESTree.TSMappedType | TSESTree.TSTypeLiteral,
  text: string
): readonly PluginTautReportEdit[] | undefined {
  if (argument.type === AST_NODE_TYPES.TSTypeLiteral) {
    return getLiteralMarkList(argument)
  }
  return getMappedMarkList(argument, text)
}

function getUnwrapEditList(
  node: TSESTree.TSTypeReference,
  argument: TSESTree.TSMappedType | TSESTree.TSTypeLiteral
): readonly PluginTautReportEdit[] {
  const { range: nodeRange } = node
  const { range: argumentRange } = argument
  const [nodeStart, nodeEnd] = nodeRange
  const [argumentStart, argumentEnd] = argumentRange
  return [
    { range: [nodeStart, argumentStart], text: '' },
    { range: [argumentEnd, nodeEnd], text: '' },
  ]
}

export function getPluginTautRuleReadonlyTypeStyleReportWrapper(
  node: TSESTree.TSTypeReference,
  text: string
): Report | undefined {
  const argument = node.typeArguments?.params.at(0)
  if (
    !isPluginTautTypeReadonlyWrapper(node) ||
    (argument?.type !== AST_NODE_TYPES.TSMappedType &&
      argument?.type !== AST_NODE_TYPES.TSTypeLiteral)
  ) {
    return undefined
  }
  const markList = getMarkList(argument, text)
  if (markList === undefined) {
    return undefined
  }
  return {
    data: {},
    editList: [...getUnwrapEditList(node, argument), ...markList],
    messageId: 'keyword',
    range: node.range,
    suggestionList: [],
  }
}
