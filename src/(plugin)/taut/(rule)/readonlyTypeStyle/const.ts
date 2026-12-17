import { ESLintUtils } from '@typescript-eslint/utils'
import type { RuleModule } from '@typescript-eslint/utils/ts-eslint'

import type { PluginTautReport } from '../../report/type.ts'

import type { PluginTautRuleReadonlyTypeStyleMessageId } from './messageId/type.ts'
import type { PluginTautRuleReadonlyTypeStyleOption } from './option/type.ts'
import { getPluginTautRuleReadonlyTypeStyleReportLiteral } from './report/literal/get/function.ts'
import { getPluginTautRuleReadonlyTypeStyleReportMapped } from './report/mapped/get/function.ts'
import { getPluginTautRuleReadonlyTypeStyleReportWrapper } from './report/wrapper/get/function.ts'

type MessageId = PluginTautRuleReadonlyTypeStyleMessageId
type Option = [PluginTautRuleReadonlyTypeStyleOption]

export const pluginTautRuleReadonlyTypeStyle: RuleModule<MessageId, Option> =
  ESLintUtils.RuleCreator.withoutDocs<Option, MessageId>({
    create: (context, [style]) => {
      type Report = PluginTautReport<MessageId>
      const { sourceCode } = context
      const { text } = sourceCode

      function report(found: Report | undefined): void {
        if (found === undefined) {
          return
        }

        const { range } = found
        const [start, end] = range
        context.report({
          fix: (fixer) =>
            found.editList.map((edit) =>
              fixer.replaceTextRange(edit.range, edit.text)
            ),
          loc: {
            end: sourceCode.getLocFromIndex(end),
            start: sourceCode.getLocFromIndex(start),
          },
          messageId: found.messageId,
        })
      }

      if (style === 'keyword') {
        return {
          TSTypeReference: (node): void => {
            report(getPluginTautRuleReadonlyTypeStyleReportWrapper(node, text))
          },
        }
      }
      return {
        TSMappedType: (node): void => {
          report(getPluginTautRuleReadonlyTypeStyleReportMapped(node, text))
        },
        TSTypeLiteral: (node): void => {
          for (const found of getPluginTautRuleReadonlyTypeStyleReportLiteral(
            node,
            text
          )) {
            report(found)
          }
        },
      }
    },
    meta: {
      defaultOptions: ['wrap'],
      docs: {
        description:
          'Enforce one way of making an object type readonly. `wrap` (the ' +
          'default) wraps a type literal or a mapped type whole in ' +
          '`Readonly<>`, so a member added later is readonly with no ' +
          'keyword to forget; `keyword` marks each member `readonly` ' +
          'instead. Interfaces, which cannot be wrapped, keep the keyword ' +
          'under either.',
      },
      fixable: 'code',
      messages: {
        keyword:
          'Mark the members `readonly` instead of wrapping the object type ' +
          'in `Readonly<>`.',
        redundantKeyword: '`readonly` is redundant inside `Readonly<>`.',
        wrap:
          'Wrap this object type whole in `Readonly<>` instead of marking ' +
          'its members `readonly`.',
      },
      schema: [{ enum: ['keyword', 'wrap'], type: 'string' }],
      type: 'suggestion',
    },
  })
