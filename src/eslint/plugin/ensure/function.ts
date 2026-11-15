import type { ESLint } from 'eslint'

function isEslintPlugin(value: unknown): value is ESLint.Plugin {
  return (
    typeof value === 'object' &&
    value !== null &&
    'rules' in value &&
    typeof value.rules === 'object' &&
    value.rules !== null
  )
}

export function ensureEslintPlugin(value: unknown): ESLint.Plugin {
  if (!isEslintPlugin(value)) {
    throw new TypeError('not an ESLint plugin: it has no rules object')
  }
  return value
}
