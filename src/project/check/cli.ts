#!/usr/bin/env node

import { formatProjectDisable } from '../disable/format/function.ts'
import { listProjectDisable } from '../disable/list/function.ts'

import { formatProjectCheck } from './format/function.ts'
import { hasProjectFinding } from './finding/has/function.ts'
import { checkProject } from './function.ts'

const cwd = process.cwd()
const result = await checkProject(cwd)
process.stdout.write(formatProjectCheck(result))
const disable = await listProjectDisable({ cwd, files: result.files })
process.stdout.write(formatProjectDisable(disable))
if (hasProjectFinding(result)) {
  process.exitCode = 1
}
