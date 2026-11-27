import { ESLintUtils } from '@typescript-eslint/utils';
import ts from 'typescript';
import { readPluginTautClassBase } from "../../class/base/read/function.js";
import { isPluginTautClassElementMember } from "../../class/element/member/is/function.js";
import { isPluginTautClassMember } from "../../class/member/is/function.js";
import { hasPluginTautClassMemberModifier } from "../../class/member/modifier/has/function.js";
import { readPluginTautClassMemberName } from "../../class/member/name/read/function.js";
const narrowestFirst = [
    'private',
    'protected',
    'public',
];
function readAccessibility(node) {
    if (hasPluginTautClassMemberModifier(node, ts.SyntaxKind.PrivateKeyword)) {
        return 'private';
    }
    if (hasPluginTautClassMemberModifier(node, ts.SyntaxKind.ProtectedKeyword)) {
        return 'protected';
    }
    return 'public';
}
function findNarrowestAncestor(baseTypes, name) {
    const ranks = baseTypes.flatMap((base) => (base.getProperty(name)?.declarations ?? [])
        .filter((declaration) => isPluginTautClassMember(declaration))
        .map((declaration) => narrowestFirst.indexOf(readAccessibility(declaration))));
    if (ranks.length === 0) {
        return undefined;
    }
    return narrowestFirst.at(Math.min(...ranks));
}
function readStaticBase(checker, declaration) {
    if (!ts.isClassLike(declaration)) {
        return [];
    }
    const extended = declaration.heritageClauses?.find(({ token }) => token === ts.SyntaxKind.ExtendsKeyword);
    return (extended?.types ?? []).map(({ expression }) => checker.getTypeAtLocation(expression));
}
export const pluginTautRuleNoVisibilityWidening = ESLintUtils.RuleCreator.withoutDocs({
    create: (context) => {
        const services = ESLintUtils.getParserServices(context);
        const checker = services.program.getTypeChecker();
        function checkElement(element, baseTypes) {
            const member = services.esTreeNodeToTSNodeMap.get(element);
            const name = readPluginTautClassMemberName(member);
            if (name === undefined) {
                return;
            }
            const base = findNarrowestAncestor(baseTypes, name);
            const child = readAccessibility(member);
            if (base !== undefined &&
                narrowestFirst.indexOf(child) > narrowestFirst.indexOf(base)) {
                context.report({
                    data: { base, child, name },
                    messageId: 'widened',
                    node: element.key,
                });
            }
        }
        function checkClass(node) {
            const instanceBase = readPluginTautClassBase(checker, services.esTreeNodeToTSNodeMap.get(node));
            const staticBase = readStaticBase(checker, services.esTreeNodeToTSNodeMap.get(node));
            for (const element of node.body.body) {
                if (isPluginTautClassElementMember(element)) {
                    if (element.static) {
                        checkElement(element, staticBase);
                    }
                    else {
                        checkElement(element, instanceBase);
                    }
                }
            }
        }
        return { ClassDeclaration: checkClass, ClassExpression: checkClass };
    },
    meta: {
        defaultOptions: [],
        docs: {
            description: 'Disallow widening a member’s visibility beyond what an ancestor ' +
                'class declares, for instance and static members alike.',
        },
        messages: {
            widened: "'{{name}}' widens visibility from '{{base}}' (an ancestor’s) to " +
                "'{{child}}'; keep it '{{base}}'.",
        },
        schema: [],
        type: 'problem',
    },
});
