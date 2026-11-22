import { fileCode } from '../../../(file)/code/const.ts'
import type { Decision } from '../../../decision/type.ts'

const byRecord: readonly Decision[] = [
  {
    decided: '2026-11-15',
    entry: ['error', { allow: ['eslint-disable-next-line'] }],
    kind: 'relaxation',
    lesson:
      'every directive is a hidden config change: allowing exactly one ' +
      'kind, each with its reason, keeps them few and visible',
    reason:
      'a single line sometimes needs an exception that a file-scoped ' +
      'record would overreach',
    rule: '@eslint-community/eslint-comments/no-use',
  },
  {
    decided: '2026-11-15',
    kind: 'policy',
    options: [],
    reason: 'a project lists its own',
    rule: '@eslint-community/eslint-comments/no-restricted-disable',
  },
]

export const pluginEslintCommentsDecision: readonly Decision[] = byRecord.map(
  (decision) => ({ ...decision, files: decision.files ?? [...fileCode] })
)
