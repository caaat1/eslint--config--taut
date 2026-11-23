#!/usr/bin/env node
import process from 'node:process';
import { formatProjectDisable } from "../disable/format/function.js";
import { listProjectDisable } from "../disable/list/function.js";
import { formatProjectCheck } from "./format/function.js";
import { checkProject } from "./function.js";
const cwd = process.cwd();
const result = await checkProject(cwd);
process.stdout.write(formatProjectCheck(result));
const disable = await listProjectDisable({ cwd, files: result.files });
process.stdout.write(formatProjectDisable(disable));
const { stale, undecided, unowned } = result.check;
if (stale.length + undecided.length + unowned.length > 0) {
    process.exitCode = 1;
}
