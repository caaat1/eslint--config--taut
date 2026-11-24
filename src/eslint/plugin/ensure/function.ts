import type { ESLint } from 'eslint'

import { isObject } from '../../../object/is/function.ts'

function isEslintPlugin(value: unknown): value is ESLint.Plugin {
  return isObject(value) && 'rules' in value && isObject(value.rules)
}

export function ensureEslintPlugin(value: unknown): ESLint.Plugin {
  if (!isEslintPlugin(value)) {
    throw new TypeError('not an ESLint plugin: it has no rules object')
  }
  return value
}
