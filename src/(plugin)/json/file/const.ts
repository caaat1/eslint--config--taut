import { fileJson } from '../../../(file)/json/const.ts'
import { fileJson5 } from '../../../(file)/json5/const.ts'
import { fileJsonc } from '../../../(file)/jsonc/const.ts'

export const pluginJsonFile: readonly string[] = [
  ...fileJson,
  ...fileJsonc,
  ...fileJson5,
]
