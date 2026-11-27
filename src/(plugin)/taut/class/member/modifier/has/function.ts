import ts from 'typescript'

export function hasPluginTautClassMemberModifier(
  node: ts.Node,
  kind: ts.ModifierSyntaxKind
): boolean {
  return (
    ts.canHaveModifiers(node) &&
    (ts.getModifiers(node) ?? []).some((modifier) => modifier.kind === kind)
  )
}
