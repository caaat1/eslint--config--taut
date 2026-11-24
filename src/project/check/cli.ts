#!/usr/bin/env node

import process from 'node:process'

import { formatProjectDisable } from '../disable/format/function.ts'
import { listProjectDisable } from '../disable/list/function.ts'

import { formatProjectCheck } from './format/function.ts'
import { checkProject } from './function.ts'

const cwd = process.cwd()
const result = await checkProject(cwd)
process.stdout.write(formatProjectCheck(result))
const disable = await listProjectDisable({ cwd, files: result.files })
process.stdout.write(formatProjectDisable(disable))
const {
  check: { stale, undecided, unowned },
} = result
if (stale.length + undecided.length + unowned.length > 0) {
  process.exitCode = 1
}
