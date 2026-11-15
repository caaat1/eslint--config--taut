import { ESLint } from 'eslint';
import { checkDecision } from "../../decision/check/function.js";
import { listProjectFile } from "../file/list/function.js";
import { readProject } from "../read/function.js";
export async function checkProject(root) {
    const eslint = new ESLint({ cwd: root });
    const configFile = await eslint.findConfigFile();
    if (configFile === undefined) {
        throw new Error(`${root} has no ESLint config file`);
    }
    const project = await readProject(configFile);
    const files = await listProjectFile(eslint, root);
    const check = await checkDecision({
        actual: { cwd: root },
        baseline: project.baseline,
        cwd: root,
        decisions: project.decision,
        files,
    });
    return { check, configFile, files };
}
