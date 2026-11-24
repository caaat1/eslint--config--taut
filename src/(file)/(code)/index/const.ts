import { fileCode } from '../../code/const.ts'

export const fileCodeIndex: readonly string[] = fileCode.map((glob) =>
  glob.replace('**/*.', '**/index.')
)
