import { ConfigCommentParser } from '@eslint/plugin-kit'

import type { ProjectDisableParsed } from '../parsed/type.ts'

const parser = new ConfigCommentParser()

export function parseProjectDisable(
  comment: string
): ProjectDisableParsed | undefined {
  const directive = parser.parseDirective(comment)
  if (directive?.label !== 'eslint-disable-next-line') {
    return undefined
  }
  return {
    reason: directive.justification.replaceAll(/\s+/gv, ' '),
    rule: Object.keys(parser.parseListConfig(directive.value)),
  }
}
