import type { Decision } from '../../../decision/type.ts'
import type { ProjectCheck } from '../type.ts'

function describeScope(files: readonly string[] | undefined): string {
  if (files === undefined) {
    return ''
  }
  return ` (${files.join(', ')})`
}

function describeStale(decision: Decision): string {
  const scope = describeScope(decision.files)
  return `  ${decision.kind} of ${decision.rule}${scope}: changes nothing`
}

function describeUndecided({ check }: ProjectCheck): string[] {
  const byChange = Map.groupBy(check.undecided, ({ difference }) =>
    JSON.stringify([difference.rule, difference.expected, difference.actual])
  )
  return byChange
    .values()
    .flatMap((group) => {
      const [first] = group
      if (first === undefined) {
        return []
      }
      const {
        difference: { actual, expected, rule },
      } = first
      const files = group.map(({ file }) => file).join(', ')
      return [
        `  ${rule}: expected ${JSON.stringify(expected)}, ` +
          `found ${JSON.stringify(actual)} in ${String(group.length)} ` +
          `file(s): ${files}`,
      ]
    })
    .toArray()
}

function describeUnowned({ check }: ProjectCheck): string[] {
  const byHandover = Map.groupBy(check.unowned, ({ decision }) => decision)
  return [...byHandover].map(([decision, group]) => {
    const files = group.map(({ file }) => file).join(', ')
    return (
      `  ${decision.rule} is handed over to ${decision.by}, which is off ` +
      `in ${String(group.length)} file(s): ${files}`
    )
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
    lines.push('stale:', ...check.stale.map((stale) => describeStale(stale)))
  }
  if (check.unowned.length > 0) {
    lines.push('unowned:', ...describeUnowned(result))
  }
  const failures =
    check.undecided.length + check.stale.length + check.unowned.length
  if (failures === 0) {
    lines.push('every change is decided, no record is stale')
  }
  return `${lines.join('\n')}\n`
}
