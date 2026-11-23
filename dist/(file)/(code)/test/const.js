import { fileCode } from "../../code/const.js";
export const fileCodeTest = fileCode.map((glob) => glob.replace('**/*.', '**/*.test.'));
