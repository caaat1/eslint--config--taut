import { fileCode } from "../../code/const.js";
export const fileCodeIndex = fileCode.map((glob) => glob.replace('**/*.', '**/index.'));
