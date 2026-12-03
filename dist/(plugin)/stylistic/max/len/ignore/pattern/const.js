import { pluginPrettierOption } from "../../../../../prettier/option/const.js";
const modulePath = "'[^']+'";
const patternModulePath = [
    String.raw `^\s*(?:import|export)\b.*\bfrom ${modulePath}$`,
    String.raw `^\s*\} from ${modulePath}$`,
    String.raw `^\s*import ${modulePath}$`,
    String.raw `^\s*\* @import\b.*\bfrom ${modulePath}$`,
].join('|');
const patternUrlInComment = String.raw `^\s*(?:\/\/|\*).*\bhttps?:\/\/\S+`;
const identifierLongShareOfWidth = 0.5;
const identifierLong = pluginPrettierOption.printWidth * identifierLongShareOfWidth;
const identifierPart = String.raw `[\w$]`;
const backtick = '`';
const patternIdentifierLong = [
    String.raw `^(?!\s*(?:\/\/|\/\*|\*))`,
    `[^'"${backtick}]*`,
    `(?<!${identifierPart})`,
    '[A-Za-z_$]',
    `${identifierPart}{${String(identifierLong - 1)},}`,
    `(?!${identifierPart})`,
].join('');
const modifierExport = String.raw `(?:export\s+(?:default\s+)?)?`;
const modifierAbstract = String.raw `(?:abstract\s+)?`;
const headOfClass = String.raw `class\s+[\w$]+\s+extends\s`;
const patternClassHead = [
    String.raw `^\s*${modifierExport}${modifierAbstract}${headOfClass}`,
    String.raw `^\s*>\s+extends\s`,
].join('|');
export const pluginStylisticMaxLenIgnorePattern = [
    patternModulePath,
    patternUrlInComment,
    patternIdentifierLong,
    patternClassHead,
].join('|');
