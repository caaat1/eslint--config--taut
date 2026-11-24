import type { ProjectDisable } from '../type.ts'

const everyRule = '(every rule)'

function listRule(disable: ProjectDisable): readonly string[] {
  if (disable.rule.length === 0) {
    return [everyRule]
  }
  return disable.rule
}

function describeReason(reason: string): string {
  if (reason === '') {
    return '(no reason)'
  }
  return reason
}

export function formatProjectDisable(list: readonly ProjectDisable[]): string {
  if (list.length === 0) {
    return 'inline disables: none\n'
  }
  const byRule = Map.groupBy(
    list.flatMap((disable) =>
      listRule(disable).map((rule) => ({ disable, rule }))
    ),
    ({ rule }) => rule
  )
  const lines = [`inline disables: ${String(list.length)}`]
  const rules = byRule
    .keys()
    .toArray()
    .toSorted((left, right) => left.localeCompare(right))
  for (const rule of rules) {
    const entries = byRule.get(rule) ?? []
    lines.push(`  ${rule} (${String(entries.length)}):`)
    for (const { disable } of entries) {
      const reason = describeReason(disable.reason)
      lines.push(`    ${disable.file}:${String(disable.line)} ${reason}`)
    }
  }
  return `${lines.join('\n')}\n`
}
