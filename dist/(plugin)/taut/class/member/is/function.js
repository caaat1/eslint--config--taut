import ts from 'typescript';
export function isPluginTautClassMember(node) {
    return (ts.isMethodDeclaration(node) ||
        ts.isPropertyDeclaration(node) ||
        ts.isGetAccessor(node) ||
        ts.isSetAccessor(node));
}
