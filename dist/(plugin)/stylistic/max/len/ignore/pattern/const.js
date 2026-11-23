const modulePath = "'[^']+'";
const patternModulePath = [
    String.raw `^\s*(?:import|export)\b.*\bfrom ${modulePath}$`,
    String.raw `^\s*\} from ${modulePath}$`,
    String.raw `^\s*import ${modulePath}$`,
    String.raw `^\s*\* @import\b.*\bfrom ${modulePath}$`,
].join('|');
const patternUrlInComment = String.raw `^\s*(?:\/\/|\*).*\bhttps?:\/\/\S+`;
export const pluginStylisticMaxLenIgnorePattern = [
    patternModulePath,
    patternUrlInComment,
].join('|');
