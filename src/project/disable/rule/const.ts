import type { Rule } from 'eslint'

import { isObject } from '../../../object/is/function.ts'
import { parseProjectDisable } from '../parse/function.ts'

export const projectDisableRule: Rule.RuleModule = {
  create: (context) => ({
    Program: (): void => {
      for (const comment of context.sourceCode.getAllComments()) {
        const parsed = parseProjectDisable(comment.value)
        if (parsed !== undefined && isObject(comment.loc)) {
          context.report({
            loc: comment.loc,
            message: JSON.stringify(parsed),
          })
        }
      }
    },
  }),
  meta: { schema: [], type: 'suggestion' },
}
