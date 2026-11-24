import plugin from 'eslint-plugin-unicorn';
import { fileCodeJs } from "../../../../(file)/(code)/js/const.js";
import { readDecisionEntry } from "../../../../decision/entry/read/function.js";
import { pluginUnicornLayer } from "../../layer/const.js";
import { pluginUnicornNamespace } from "../../namespace/const.js";
const prefix = `${pluginUnicornNamespace}/`;
const languageCode = 'js/js';
function isForCode(files) {
    return (files === undefined ||
        files.some((glob) => typeof glob === 'string' && fileCodeJs.includes(glob)));
}
function isSupported(name, language) {
    const languages = plugin.rules?.[name]?.meta?.languages;
    if (!Array.isArray(languages)) {
        return language === languageCode;
    }
    return languages.includes('*') || languages.includes(language);
}
function readCodeEntry(rule) {
    const fromBaseline = pluginUnicornLayer.baseline
        .filter((config) => isForCode(config.files))
        .map((config) => config.rules?.[rule])
        .findLast((entry) => entry !== undefined);
    const fromDecision = pluginUnicornLayer.decision
        .filter((decision) => decision.rule === rule && isForCode(decision.files))
        .map((decision) => readDecisionEntry(decision))
        .at(-1);
    return fromDecision ?? fromBaseline;
}
export function buildPluginUnicornMirror({ language, }) {
    return Object.fromEntries(Object.keys(plugin.rules ?? {})
        .filter((name) => isSupported(name, languageCode) && isSupported(name, language))
        .flatMap((name) => {
        const entry = readCodeEntry(`${prefix}${name}`);
        if (entry === undefined) {
            return [];
        }
        return [[`${prefix}${name}`, entry]];
    }));
}
