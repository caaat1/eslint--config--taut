import { fileCode } from "../../code/const.js";
export const fileCodeConst = fileCode.map((glob) => glob.replace('**/*.', '**/const.'));
