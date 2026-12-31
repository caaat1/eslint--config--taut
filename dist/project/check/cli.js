#!/usr/bin/env node
import { reportProject } from 'eslint-decision';
import { projectExport } from "../export/const.js";
const { isPassed, text } = await reportProject({
    command: 'taut-check',
    cwd: process.cwd(),
    exportName: projectExport,
});
process.stdout.write(text);
if (!isPassed) {
    process.exitCode = 1;
}
