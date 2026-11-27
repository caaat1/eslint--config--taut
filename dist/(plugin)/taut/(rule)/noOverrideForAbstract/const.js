import { ESLintUtils } from '@typescript-eslint/utils';
import ts from 'typescript';
import { readPluginTautClassBase } from "../../class/base/read/function.js";
import { isPluginTautClassElementMember } from "../../class/element/member/is/function.js";
import { isPluginTautClassMember } from "../../class/member/is/function.js";
import { hasPluginTautClassMemberModifier } from "../../class/member/modifier/has/function.js";
import { readPluginTautClassMemberName } from "../../class/member/name/read/function.js";
function isAbstract(node) {
    return hasPluginTautClassMemberModifier(node, ts.SyntaxKind.AbstractKeyword);
}
function findAbstractOnlyDeclarer(baseTypes, name) {
    return baseTypes.find((base) => {
        const declarations = (base.getProperty(name)?.declarations ?? []).filter((declaration) => isPluginTautClassMember(declaration));
        return (declarations.length > 0 &&
            declarations.every((declaration) => isAbstract(declaration)));
    });
}
export const pluginTautRuleNoOverrideForAbstract = ESLintUtils.RuleCreator.withoutDocs({
    create: (context) => {
        const services = ESLintUtils.getParserServices(context);
        const checker = services.program.getTypeChecker();
        function checkElement(element, baseTypes) {
            if (!isPluginTautClassElementMember(element) || element.static) {
                return;
            }
            const member = services.esTreeNodeToTSNodeMap.get(element);
            const name = readPluginTautClassMemberName(member);
            if (name === undefined ||
                !hasPluginTautClassMemberModifier(member, ts.SyntaxKind.OverrideKeyword) ||
                isAbstract(member)) {
                return;
            }
            const declarer = findAbstractOnlyDeclarer(baseTypes, name);
            if (declarer !== undefined) {
                context.report({
                    data: { ancestor: declarer.symbol.name, name },
                    messageId: 'implementation',
                    node: element.key,
                });
            }
        }
        function checkClass(node) {
            const baseTypes = readPluginTautClassBase(checker, services.esTreeNodeToTSNodeMap.get(node));
            for (const element of node.body.body) {
                checkElement(element, baseTypes);
            }
        }
        return { ClassDeclaration: checkClass, ClassExpression: checkClass };
    },
    meta: {
        defaultOptions: [],
        docs: {
            description: 'Forbid `override` on a concrete member that implements an ' +
                'abstract member of an ancestor, so `override` means only ' +
                'replacing a concrete member. `abstract override` stays allowed: ' +
                'it narrows the abstract member (TypeScript demands `override` ' +
                'there, TS4116) and implements nothing.',
        },
        messages: {
            implementation: "'{{name}}' implements an abstract member of '{{ancestor}}' and " +
                'replaces nothing; drop `override`.',
        },
        schema: [],
        type: 'problem',
    },
});
