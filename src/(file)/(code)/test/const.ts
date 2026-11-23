import { fileCode } from '../../code/const.ts'

export const fileCodeTest: readonly string[] = fileCode.map((glob) =>
  glob.replace('**/*.', '**/*.test.')
)
