import { ConfigCommentParser } from '@eslint/plugin-kit'

import type { ProjectDisableParsed } from '../parsed/type.ts'

export function parseProjectDisable(
  comment: string
): ProjectDisableParsed | undefined {
  const parser = new ConfigCommentParser()
  const directive = parser.parseDirective(comment)
  if (directive?.label !== 'eslint-disable-next-line') {
    return undefined
  }
  return {
    reason: directive.justification.replaceAll(/\s+/gv, ' '),
    rule: Object.keys(parser.parseListConfig(directive.value)),
  }
}
