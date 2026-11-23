import { fileCode } from '../../code/const.ts'

export const fileCodeConst: readonly string[] = fileCode.map((glob) =>
  glob.replace('**/*.', '**/const.')
)
