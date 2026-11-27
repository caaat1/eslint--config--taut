import type ts from 'typescript'

export function readPluginTautClassBase(
  checker: ts.TypeChecker,
  declaration: ts.Node
): readonly ts.BaseType[] {
  return checker.getTypeAtLocation(declaration).getBaseTypes() ?? []
}
