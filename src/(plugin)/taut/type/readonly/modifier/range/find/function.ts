import type { PluginTautReportRange } from '../../../../../report/range/type.ts'

export function findPluginTautTypeReadonlyModifierRange(
  text: string,
  nodeRange: PluginTautReportRange
): PluginTautReportRange | undefined {
  const [start] = nodeRange
  const headPattern = /\{\s*/vy
  const modifierPattern = /\+?readonly\s*/vy
  headPattern.lastIndex = start
  const from = start + (headPattern.exec(text)?.at(0)?.length ?? 0)
  modifierPattern.lastIndex = from
  const modifier = modifierPattern.exec(text)?.at(0)
  if (modifier === undefined) {
    return undefined
  }
  return [from, from + modifier.length]
}
