import { writeFile } from 'node:fs/promises'

import { formatPluginPrettierConfigJson } from '../../../../../src/(plugin)/prettier/config/json/format/function.ts'

await writeFile('dist/prettier.json', formatPluginPrettierConfigJson())
