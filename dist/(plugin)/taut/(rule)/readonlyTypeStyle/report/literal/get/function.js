import { isPluginTautTypeMemberReadonlyCapable } from "../../../../../type/member/readonlyCapable/is/function.js";
import { isPluginTautTypeMemberUnassignable } from "../../../../../type/member/unassignable/is/function.js";
import { findPluginTautTypeReadonlyModifierRange } from "../../../../../type/readonly/modifier/range/find/function.js";
import { getPluginTautTypeReadonlyWrapEdit } from "../../../../../type/readonly/wrap/edit/get/function.js";
import { findPluginTautTypeReadonlyWrapper } from "../../../../../type/readonly/wrapper/find/function.js";
function isMarked(member) {
    return isPluginTautTypeMemberReadonlyCapable(member) && member.readonly;
}
export function getPluginTautRuleReadonlyTypeStyleReportLiteral(node, text) {
    const keywordEditList = node.members
        .filter((member) => isMarked(member))
        .map(({ range }) => findPluginTautTypeReadonlyModifierRange(text, range))
        .filter((range) => range !== undefined)
        .map((range) => ({ range, text: '' }));
    if (keywordEditList.length === 0) {
        return [];
    }
    if (findPluginTautTypeReadonlyWrapper(node) !== undefined) {
        return keywordEditList.map((edit) => ({
            data: {},
            editList: [edit],
            messageId: 'redundantKeyword',
            range: edit.range,
            suggestionList: [],
        }));
    }
    if (node.members.some((member) => !isMarked(member) && !isPluginTautTypeMemberUnassignable(member))) {
        return [];
    }
    return [
        {
            data: {},
            editList: [
                ...getPluginTautTypeReadonlyWrapEdit(node.range),
                ...keywordEditList,
            ],
            messageId: 'wrap',
            range: node.range,
            suggestionList: [],
        },
    ];
}
