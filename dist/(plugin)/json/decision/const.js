import { fileJsonPackage } from "../../../(file)/(json)/package/const.js";
import { fileJsoncTool } from "../../../(file)/(jsonc)/tool/const.js";
import { fileJson } from "../../../(file)/json/const.js";
import { fileJson5 } from "../../../(file)/json5/const.js";
import { fileJsonc } from "../../../(file)/jsonc/const.js";
import { extendRuleEntry } from "../../../rule/entry/extend/function.js";
import { pluginJsonBaseline } from "../baseline/const.js";
import { pluginPrettierOption } from "../../prettier/option/const.js";
import { pluginJsonPrettierOverride } from "../prettier/override/const.js";
import { pluginUnicornNamespace } from "../../unicorn/namespace/const.js";
const decided = '2026-11-22';
const ruleCasing = 'unicorn/key-name-casing';
function readCasingEntry() {
    const entry = pluginJsonBaseline
        .map(({ rules }) => rules?.[ruleCasing])
        .find((each) => each !== undefined);
    if (entry === undefined) {
        throw new Error(`${ruleCasing}: not in the JSON baseline`);
    }
    return entry;
}
const fileJsonAll = [...fileJson, ...fileJsonc, ...fileJson5];
function handover(rule) {
    return {
        by: 'prettier/prettier',
        decided,
        files: fileJsonAll,
        kind: 'handover',
        reason: 'layout has one owner: Prettier formats JSON as it formats code, ' +
            'and this rule either repeats what Prettier prints or contradicts it',
        rule: `${pluginUnicornNamespace}/${rule}`,
    };
}
export const pluginJsonDecision = [
    {
        files: fileJsonAll,
        kind: 'convention',
        options: [{ form: 'NFC' }],
        rule: 'json/no-unnormalized-keys',
    },
    {
        files: fileJsonAll,
        kind: 'convention',
        options: [
            { ...pluginPrettierOption, ...pluginJsonPrettierOverride.options },
            { usePrettierrc: false },
        ],
        rule: 'prettier/prettier',
    },
    handover('comma-spacing'),
    handover('indent'),
    {
        decided: '2026-11-27',
        entry: extendRuleEntry(readCasingEntry(), {
            ignore: [String.raw `^\$schema$`],
        }),
        files: fileJsonAll,
        kind: 'relaxation',
        lesson: 'a naming rule governs the names the house chooses, not the names ' +
            'it has to quote',
        reason: '`$schema` is a keyword JSON Schema defines, which editors read to ' +
            'validate and complete a file; the house cannot choose its case',
        rule: ruleCasing,
    },
    {
        decided,
        entry: 'off',
        files: [...fileJsonPackage],
        kind: 'relaxation',
        lesson: 'where order carries meaning and the format has no escape, the ' +
            'file decides its own order',
        reason: 'in package.json, the order of export and import conditions decides ' +
            'resolution, `default` last; JSON can hold no disable comment, and ' +
            'Prettier removes the blank lines that would split the object into ' +
            'groups',
        rule: 'json/sort-keys',
    },
    {
        decided,
        entry: 'off',
        files: [...fileJsonPackage, ...fileJsoncTool],
        kind: 'relaxation',
        lesson: 'a naming rule governs the names the house chooses, not the names ' +
            'it has to quote',
        reason: 'keys in package.json, tsconfig files and VS Code settings are names ' +
            'other tools define: scripts, packages, export paths, settings; the ' +
            'house cannot choose their case',
        rule: ruleCasing,
    },
];
