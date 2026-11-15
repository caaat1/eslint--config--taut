import type { Decision } from '../../../decision/type.ts'
import type { ProjectCheck } from '../type.ts'

function describeStale(decision: Decision): string {
  const scope =
    decision.files === undefined ? '' : ` (${decision.files.join(', ')})`
  return `  ${decision.kind} of ${decision.rule}${scope}: changes nothing`
}

function describeUndecided({ check }: ProjectCheck): string[] {
  const byChange = Map.groupBy(check.undecided, ({ difference }) =>
    JSON.stringify([difference.rule, difference.expected, difference.actual])
  )
  return [...byChange.values()].flatMap((group) => {
    const [first] = group
    if (first === undefined) {
      return []
    }
    const { actual, expected, rule } = first.difference
    const files = group.map(({ file }) => file).join(', ')
    return [
      `  ${rule}: expected ${JSON.stringify(expected)}, ` +
        `found ${JSON.stringify(actual)} in ${String(group.length)} ` +
        `file(s): ${files}`,
    ]
  })
}

export function formatProjectCheck(result: ProjectCheck): string {
  const { check, configFile, files } = result
  const lines = [
    `taut-check: ${configFile}, ${String(files.length)} file(s) checked`,
  ]
  if (check.undecided.length > 0) {
    lines.push('undecided:', ...describeUndecided(result))
  }
  if (check.stale.length > 0) {
    lines.push('stale:', ...check.stale.map(describeStale))
  }
  if (check.undecided.length === 0 && check.stale.length === 0) {
    lines.push('every change is decided, no record is stale')
  }
  return `${lines.join('\n')}\n`
}
