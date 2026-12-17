import { findPluginTautTypeReadonlyModifierRange } from "../../../../../type/readonly/modifier/range/find/function.js";
import { getPluginTautTypeReadonlyWrapEdit } from "../../../../../type/readonly/wrap/edit/get/function.js";
import { findPluginTautTypeReadonlyWrapper } from "../../../../../type/readonly/wrapper/find/function.js";
export function getPluginTautRuleReadonlyTypeStyleReportMapped(node, text) {
    if (node.readonly !== true && node.readonly !== '+') {
        return undefined;
    }
    const range = findPluginTautTypeReadonlyModifierRange(text, node.range);
    if (range === undefined) {
        return undefined;
    }
    const remove = { range, text: '' };
    if (findPluginTautTypeReadonlyWrapper(node) !== undefined) {
        return {
            data: {},
            editList: [remove],
            messageId: 'redundantKeyword',
            range,
            suggestionList: [],
        };
    }
    return {
        data: {},
        editList: [...getPluginTautTypeReadonlyWrapEdit(node.range), remove],
        messageId: 'wrap',
        range: node.range,
        suggestionList: [],
    };
}
