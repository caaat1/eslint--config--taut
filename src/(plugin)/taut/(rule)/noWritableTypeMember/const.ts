import {
  AST_NODE_TYPES,
  ESLintUtils,
  type TSESTree,
} from '@typescript-eslint/utils'
import type {
  ReportDescriptor,
  RuleFix,
  RuleModule,
} from '@typescript-eslint/utils/ts-eslint'

import type { PluginTautReport } from '../../report/type.ts'
import { getPluginTautTypeReadonlyWrapEdit } from '../../type/readonly/wrap/edit/get/function.ts'
import { findPluginTautTypeReadonlyWrapper } from '../../type/readonly/wrapper/find/function.ts'

import type { PluginTautRuleNoWritableTypeMemberMessageId } from './messageId/type.ts'
import { getPluginTautRuleNoWritableTypeMemberReportMember } from './report/member/get/function.ts'

type MessageId = PluginTautRuleNoWritableTypeMemberMessageId
type Report = PluginTautReport<MessageId>

type Suggest = NonNullable<ReportDescriptor<MessageId>['suggest']>

function getSuggest(suggestionList: Report['suggestionList']): Suggest {
  return suggestionList.map((suggestion) => ({
    fix: (fixer): RuleFix[] =>
      suggestion.editList.map((edit) =>
        fixer.replaceTextRange(edit.range, edit.text)
      ),
    messageId: suggestion.messageId,
  }))
}

function getWrappableReport(
  node: TSESTree.TSMappedType | TSESTree.TSTypeReference,
  messageId: 'writableMapped' | 'writableRecord'
): Report | undefined {
  if (findPluginTautTypeReadonlyWrapper(node) !== undefined) {
    return undefined
  }
  return {
    data: {},
    editList: [],
    messageId,
    range: node.range,
    suggestionList: [
      {
        editList: getPluginTautTypeReadonlyWrapEdit(node.range),
        messageId: 'wrapReadonly',
      },
    ],
  }
}

function getMappedReport(node: TSESTree.TSMappedType): Report | undefined {
  if (node.readonly === true || node.readonly === '+') {
    return undefined
  }
  return getWrappableReport(node, 'writableMapped')
}

function getRecordReport(node: TSESTree.TSTypeReference): Report | undefined {
  if (
    node.typeName.type !== AST_NODE_TYPES.Identifier ||
    node.typeName.name !== 'Record'
  ) {
    return undefined
  }
  return getWrappableReport(node, 'writableRecord')
}

export const pluginTautRuleNoWritableTypeMember: RuleModule<MessageId> =
  ESLintUtils.RuleCreator.withoutDocs({
    create: (context) => {
      const { sourceCode } = context
      const { text } = sourceCode

      function report(found: Report | undefined): void {
        if (found === undefined) {
          return
        }
        const { range } = found
        const [start, end] = range
        context.report({
          data: found.data,
          loc: {
            end: sourceCode.getLocFromIndex(end),
            start: sourceCode.getLocFromIndex(start),
          },
          messageId: found.messageId,
          suggest: getSuggest(found.suggestionList),
        })
      }

      return {
        TSInterfaceBody: (node): void => {
          for (const member of node.body) {
            report(
              getPluginTautRuleNoWritableTypeMemberReportMember(member, text)
            )
          }
        },
        TSMappedType: (node): void => {
          report(getMappedReport(node))
        },
        TSTypeLiteral: (node): void => {
          if (findPluginTautTypeReadonlyWrapper(node) === undefined) {
            for (const member of node.members) {
              report(
                getPluginTautRuleNoWritableTypeMemberReportMember(member, text)
              )
            }
          }
        },
        TSTypeReference: (node): void => {
          report(getRecordReport(node))
        },
      }
    },
    meta: {
      defaultOptions: [],
      docs: {
        description:
          'Disallow a writable member in an object type: every property, ' +
          'index signature and method or setter signature of a type ' +
          'literal or an interface, every mapped type and every `Record` ' +
          'is readonly, through `Readonly<>` or the `readonly` modifier. ' +
          'TypeScript leaves a member writable unless told otherwise, so ' +
          'one that forgets slips through every other check.',
      },
      hasSuggestions: true,
      messages: {
        markReadonly: 'Mark it `readonly`.',
        wrapReadonly: 'Wrap it in `Readonly<>`.',
        writableIndex:
          'This index signature is writable; wrap its object type in ' +
          '`Readonly<>` or mark it `readonly`.',
        writableMapped:
          'This mapped type makes writable members; wrap it in `Readonly<>` ' +
          'or mark it `readonly`.',
        writableMethod:
          "'{{name}}' can be reassigned, as a method or setter signature; " +
          'wrap its object type in `Readonly<>`, or declare it a `readonly` ' +
          'property.',
        writableProperty:
          "'{{name}}' is writable; wrap its object type in `Readonly<>` or " +
          'mark it `readonly`.',
        writableRecord:
          '`Record` makes writable members; wrap it in `Readonly<>`.',
      },
      schema: [],
      type: 'problem',
    },
  })
