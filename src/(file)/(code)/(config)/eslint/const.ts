import { fileCode } from '../../../code/const.ts'

export const fileCodeConfigEslint: readonly string[] = fileCode.map((glob) =>
  glob.replace('**/*.', '**/eslint.config.')
)
