import type { Decision } from '../../../decision/type.ts'
import { hasProjectFinding } from '../finding/has/function.ts'
import type { ProjectCheck } from '../type.ts'

function describeScope(files: readonly string[] | undefined): string {
  if (files === undefined) {
    return ''
  }
  return ` (${files.join(', ')})`
}

function describeRecord({ files, kind, rule }: Decision): string {
  return `  ${kind} of ${rule}${describeScope(files)}`
}

function describeStale(decision: Decision): string {
  return `${describeRecord(decision)}: changes nothing`
}

function describeOutgrown(decision: Decision): string {
  return `${describeRecord(decision)}: the code no longer needs it`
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

function describeSection(title: string, body: readonly string[]): string[] {
  if (body.length === 0) {
    return []
  }
  return [title, ...body]
}

function describeClean(result: ProjectCheck): string[] {
  if (hasProjectFinding(result)) {
    return []
  }
  return ['every change is decided, no record is stale or outgrown']
}

export function formatProjectCheck(result: ProjectCheck): string {
  const { check, configFile, files, outgrown } = result
  const lines = [
    `taut-check: ${configFile}, ${String(files.length)} file(s) checked`,
    ...describeSection('undecided:', describeUndecided(result)),
    ...describeSection(
      'stale:',
      check.stale.map((stale) => describeStale(stale))
    ),
    ...describeSection(
      'outgrown:',
      outgrown.map((decision) => describeOutgrown(decision))
    ),
    ...describeSection('unowned:', describeUnowned(result)),
    ...describeClean(result),
  ]
  return `${lines.join('\n')}\n`
}
