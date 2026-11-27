import ts from 'typescript'

export function readPluginTautClassMemberName(
  node: ts.Node
): string | undefined {
  if (!ts.isClassElement(node) || node.name === undefined) {
    return undefined
  }
  const { name } = node
  if (
    ts.isIdentifier(name) ||
    ts.isStringLiteral(name) ||
    ts.isNumericLiteral(name)
  ) {
    return name.text
  }
  return undefined
}
