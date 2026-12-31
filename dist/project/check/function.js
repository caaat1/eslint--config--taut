import { checkProject as checkDecisionProject, } from 'eslint-decision';
import { projectExport } from "../export/const.js";
export async function checkProject(root) {
    return await checkDecisionProject(root, projectExport);
}
