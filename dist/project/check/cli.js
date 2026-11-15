#!/usr/bin/env node
import process from 'node:process';
import { formatProjectCheck } from "./format/function.js";
import { checkProject } from "./function.js";
const result = await checkProject(process.cwd());
process.stdout.write(formatProjectCheck(result));
const { stale, undecided } = result.check;
process.exitCode = stale.length + undecided.length === 0 ? 0 : 1;
