import { buildLayer } from "../../../layer/build/function.js";
import { pluginEslintCommentsBaseline } from "../baseline/const.js";
import { pluginEslintCommentsDecision } from "../decision/const.js";
export const pluginEslintCommentsLayer = buildLayer([pluginEslintCommentsBaseline], pluginEslintCommentsDecision);
