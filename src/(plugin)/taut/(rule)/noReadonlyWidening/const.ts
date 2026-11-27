import {
  AST_NODE_TYPES,
  ESLintUtils,
  type TSESTree,
} from '@typescript-eslint/utils'
import type { RuleModule } from '@typescript-eslint/utils/ts-eslint'
import ts from 'typescript'

import { readPluginTautClassBase } from '../../class/base/read/function.ts'
import { hasPluginTautClassMemberModifier } from '../../class/member/modifier/has/function.ts'
import { readPluginTautClassMemberName } from '../../class/member/name/read/function.ts'
import type { PluginTautClass } from '../../class/type.ts'

function isReadonly(node: ts.Node): boolean {
  return hasPluginTautClassMemberModifier(node, ts.SyntaxKind.ReadonlyKeyword)
}

function findReadonlyDeclarer(
  baseTypes: readonly ts.BaseType[],
  name: string
): ts.BaseType | undefined {
  return baseTypes.find((base) =>
    (base.getProperty(name)?.declarations ?? []).some(
      (declaration) =>
        ts.isPropertyDeclaration(declaration) && isReadonly(declaration)
    )
  )
}

export const pluginTautRuleNoReadonlyWidening: RuleModule<'readonlyDropped'> =
  ESLintUtils.RuleCreator.withoutDocs({
    create: (context) => {
      const services = ESLintUtils.getParserServices(context)
      const checker = services.program.getTypeChecker()

      function checkElement(
        element: TSESTree.ClassElement,
        baseTypes: readonly ts.BaseType[]
      ): void {
        // The base types are the instance side, where no static is found.
        if (
          element.type !== AST_NODE_TYPES.PropertyDefinition ||
          element.static
        ) {
          return
        }
        const member = services.esTreeNodeToTSNodeMap.get(element)
        const name = readPluginTautClassMemberName(member)
        if (name === undefined || isReadonly(member)) {
          return
        }
        const declarer = findReadonlyDeclarer(baseTypes, name)
        if (declarer !== undefined) {
          context.report({
            data: { ancestor: declarer.symbol.name, name },
            messageId: 'readonlyDropped',
            node: element.key,
          })
        }
      }

      function checkClass(node: PluginTautClass): void {
        const baseTypes = readPluginTautClassBase(
          checker,
          services.esTreeNodeToTSNodeMap.get(node)
        )
        for (const element of node.body.body) {
          checkElement(element, baseTypes)
        }
      }

      return { ClassDeclaration: checkClass, ClassExpression: checkClass }
    },
    meta: {
      defaultOptions: [],
      docs: {
        description:
          'Disallow dropping a property’s `readonly` relative to what an ' +
          'ancestor class declares. TypeScript does not enforce this: a ' +
          'subclass’s own declaration governs its member’s mutability, so a ' +
          'redeclaration without `readonly` may reassign, even through a ' +
          'reference typed as the ancestor.',
      },
      messages: {
        readonlyDropped:
          "'{{name}}' is declared `readonly` on ancestor '{{ancestor}}' but " +
          "not here; keep it `readonly`, or the ancestor's `readonly` is a " +
          'lie for this subclass.',
      },
      schema: [],
      type: 'problem',
    },
  })
