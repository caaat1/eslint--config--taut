import ts from 'typescript'

export function isPluginTautClassMember(node: ts.Node): boolean {
  return (
    ts.isMethodDeclaration(node) ||
    ts.isPropertyDeclaration(node) ||
    ts.isGetAccessor(node) ||
    ts.isSetAccessor(node)
  )
}
