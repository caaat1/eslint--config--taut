import type { PluginTautReportEdit } from '../../../../../report/edit/type.ts'
import type { PluginTautReportRange } from '../../../../../report/range/type.ts'

export function getPluginTautTypeReadonlyWrapEdit(
  range: PluginTautReportRange
): readonly PluginTautReportEdit[] {
  const [start, end] = range
  return [
    { range: [start, start], text: 'Readonly<' },
    { range: [end, end], text: '>' },
  ]
}
