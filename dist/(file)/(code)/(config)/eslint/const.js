import { fileCode } from "../../../code/const.js";
export const fileCodeConfigEslint = fileCode.map((glob) => glob.replace('**/*.', '**/eslint.config.'));
