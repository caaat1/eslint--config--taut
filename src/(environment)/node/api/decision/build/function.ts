import { fileCode } from '../../../../../(file)/code/const.ts'
import type { Decision } from '../../../../../decision/type.ts'
import { environmentNodeApi } from '../../const.ts'

import type { EnvironmentNodeApiDecisionBuildSubject } from './subject/type.ts'

export function buildEnvironmentNodeApiDecision({
  line,
}: EnvironmentNodeApiDecisionBuildSubject): Decision[] {
  return Object.entries(environmentNodeApi)
    .filter(([, { since }]) => since === undefined || line < since)
    .map(([rule, { name }]) => ({
      decided: '2026-11-23',
      entry: 'off',
      files: [...fileCode],
      kind: 'relaxation',
      lesson:
        'a rule that asks for the newest API assumes the newest runtime; ' +
        'the oldest runtime a project promises decides',
      reason:
        `Node ${String(line)}, the oldest line the project’s engines ` +
        `allow, lacks \`${name}\``,
      rule,
    }))
}
