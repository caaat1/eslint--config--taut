import { fileCodeJs } from '../(code)/js/const.ts'

export const fileCode: readonly string[] = [
  ...fileCodeJs,
  '**/*.ts',
  '**/*.mts',
  '**/*.cts',
]
