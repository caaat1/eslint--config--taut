import { AST_NODE_TYPES, ESLintUtils, } from '@typescript-eslint/utils';
import { getPluginTautTypeReadonlyWrapEdit } from "../../type/readonly/wrap/edit/get/function.js";
import { findPluginTautTypeReadonlyWrapper } from "../../type/readonly/wrapper/find/function.js";
import { getPluginTautRuleNoWritableTypeMemberReportMember } from "./report/member/get/function.js";
function getSuggest(suggestionList) {
    return suggestionList.map((suggestion) => ({
        fix: (fixer) => suggestion.editList.map((edit) => fixer.replaceTextRange(edit.range, edit.text)),
        messageId: suggestion.messageId,
    }));
}
function getWrappableReport(node, messageId) {
    if (findPluginTautTypeReadonlyWrapper(node) !== undefined) {
        return undefined;
    }
    return {
        data: {},
        editList: [],
        messageId,
        range: node.range,
        suggestionList: [
            {
                editList: getPluginTautTypeReadonlyWrapEdit(node.range),
                messageId: 'wrapReadonly',
            },
        ],
    };
}
function getMappedReport(node) {
    if (node.readonly === true || node.readonly === '+') {
        return undefined;
    }
    return getWrappableReport(node, 'writableMapped');
}
function getRecordReport(node) {
    if (node.typeName.type !== AST_NODE_TYPES.Identifier ||
        node.typeName.name !== 'Record') {
        return undefined;
    }
    return getWrappableReport(node, 'writableRecord');
}
export const pluginTautRuleNoWritableTypeMember = ESLintUtils.RuleCreator.withoutDocs({
    create: (context) => {
        const { sourceCode } = context;
        const { text } = sourceCode;
        function report(found) {
            if (found === undefined) {
                return;
            }
            const { range } = found;
            const [start, end] = range;
            context.report({
                data: found.data,
                loc: {
                    end: sourceCode.getLocFromIndex(end),
                    start: sourceCode.getLocFromIndex(start),
                },
                messageId: found.messageId,
                suggest: getSuggest(found.suggestionList),
            });
        }
        return {
            TSInterfaceBody: (node) => {
                for (const member of node.body) {
                    report(getPluginTautRuleNoWritableTypeMemberReportMember(member, text));
                }
            },
            TSMappedType: (node) => {
                report(getMappedReport(node));
            },
            TSTypeLiteral: (node) => {
                if (findPluginTautTypeReadonlyWrapper(node) === undefined) {
                    for (const member of node.members) {
                        report(getPluginTautRuleNoWritableTypeMemberReportMember(member, text));
                    }
                }
            },
            TSTypeReference: (node) => {
                report(getRecordReport(node));
            },
        };
    },
    meta: {
        defaultOptions: [],
        docs: {
            description: 'Disallow a writable member in an object type: every property, ' +
                'index signature and method or setter signature of a type ' +
                'literal or an interface, every mapped type and every `Record` ' +
                'is readonly, through `Readonly<>` or the `readonly` modifier. ' +
                'TypeScript leaves a member writable unless told otherwise, so ' +
                'one that forgets slips through every other check.',
        },
        hasSuggestions: true,
        messages: {
            markReadonly: 'Mark it `readonly`.',
            wrapReadonly: 'Wrap it in `Readonly<>`.',
            writableIndex: 'This index signature is writable; wrap its object type in ' +
                '`Readonly<>` or mark it `readonly`.',
            writableMapped: 'This mapped type makes writable members; wrap it in `Readonly<>` ' +
                'or mark it `readonly`.',
            writableMethod: "'{{name}}' can be reassigned, as a method or setter signature; " +
                'wrap its object type in `Readonly<>`, or declare it a `readonly` ' +
                'property.',
            writableProperty: "'{{name}}' is writable; wrap its object type in `Readonly<>` or " +
                'mark it `readonly`.',
            writableRecord: '`Record` makes writable members; wrap it in `Readonly<>`.',
        },
        schema: [],
        type: 'problem',
    },
});
