import type { Rule } from 'eslint'

import { parseProjectDisable } from '../parse/function.ts'

export const projectDisableRule: Rule.RuleModule = {
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          const parsed = parseProjectDisable(comment.value)
          if (parsed !== undefined && comment.loc) {
            context.report({
              loc: comment.loc,
              message: JSON.stringify(parsed),
            })
          }
        }
      },
    }
  },
  meta: { schema: [], type: 'suggestion' },
}
