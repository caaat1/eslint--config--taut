import type { ProjectDisable } from '../type.ts'

const everyRule = '(every rule)'

export function formatProjectDisable(list: readonly ProjectDisable[]): string {
  if (list.length === 0) {
    return 'inline disables: none\n'
  }
  const byRule = Map.groupBy(
    list.flatMap((disable) =>
      (disable.rule.length === 0 ? [everyRule] : disable.rule).map((rule) => ({
        disable,
        rule,
      }))
    ),
    ({ rule }) => rule
  )
  const lines = [`inline disables: ${String(list.length)}`]
  for (const rule of [...byRule.keys()].toSorted()) {
    const entries = byRule.get(rule) ?? []
    lines.push(`  ${rule} (${String(entries.length)}):`)
    for (const { disable } of entries) {
      const reason = disable.reason === '' ? '(no reason)' : disable.reason
      lines.push(`    ${disable.file}:${String(disable.line)} ${reason}`)
    }
  }
  return `${lines.join('\n')}\n`
}
