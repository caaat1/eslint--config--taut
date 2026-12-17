import { AST_NODE_TYPES } from '@typescript-eslint/utils';
import { isPluginTautTypeMemberReadonlyCapable } from "../../../../../type/member/readonlyCapable/is/function.js";
import { isPluginTautTypeMemberUnassignable } from "../../../../../type/member/unassignable/is/function.js";
import { isPluginTautTypeReadonlyWrapper } from "../../../../../type/readonly/wrapper/is/function.js";
function getLiteralMarkList(argument) {
    if (argument.members.some((member) => !isPluginTautTypeMemberReadonlyCapable(member) &&
        !isPluginTautTypeMemberUnassignable(member))) {
        return undefined;
    }
    return argument.members
        .filter(isPluginTautTypeMemberReadonlyCapable)
        .filter((member) => !member.readonly)
        .map(({ range }) => range)
        .map(([memberStart]) => ({
        range: [memberStart, memberStart],
        text: 'readonly ',
    }));
}
function getMappedMarkList(argument, text) {
    if (argument.readonly === '-') {
        return undefined;
    }
    if (argument.readonly === true || argument.readonly === '+') {
        return [];
    }
    const { range } = argument;
    const [start] = range;
    const bracket = text.indexOf('[', start);
    return [{ range: [bracket, bracket], text: 'readonly ' }];
}
function getMarkList(argument, text) {
    if (argument.type === AST_NODE_TYPES.TSTypeLiteral) {
        return getLiteralMarkList(argument);
    }
    return getMappedMarkList(argument, text);
}
function getUnwrapEditList(node, argument) {
    const { range: nodeRange } = node;
    const { range: argumentRange } = argument;
    const [nodeStart, nodeEnd] = nodeRange;
    const [argumentStart, argumentEnd] = argumentRange;
    return [
        { range: [nodeStart, argumentStart], text: '' },
        { range: [argumentEnd, nodeEnd], text: '' },
    ];
}
export function getPluginTautRuleReadonlyTypeStyleReportWrapper(node, text) {
    const argument = node.typeArguments?.params.at(0);
    if (!isPluginTautTypeReadonlyWrapper(node) ||
        (argument?.type !== AST_NODE_TYPES.TSMappedType &&
            argument?.type !== AST_NODE_TYPES.TSTypeLiteral)) {
        return undefined;
    }
    const markList = getMarkList(argument, text);
    if (markList === undefined) {
        return undefined;
    }
    return {
        data: {},
        editList: [...getUnwrapEditList(node, argument), ...markList],
        messageId: 'keyword',
        range: node.range,
        suggestionList: [],
    };
}
