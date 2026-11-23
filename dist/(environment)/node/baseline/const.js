import globals from 'globals';
import { fileCodeJsCommonJs } from "../../../(file)/(code)/(js)/commonJs/const.js";
import { fileCode } from "../../../(file)/code/const.js";
export const environmentNodeBaseline = [
    {
        files: [...fileCode],
        languageOptions: { globals: globals.nodeBuiltin },
        name: 'taut/baseline/environment/node',
    },
    {
        files: [...fileCodeJsCommonJs],
        languageOptions: { globals: globals.node },
        name: 'taut/baseline/environment/node/commonjs',
    },
];
