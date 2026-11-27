import ts from 'typescript';
export function hasPluginTautClassMemberModifier(node, kind) {
    return (ts.canHaveModifiers(node) &&
        (ts.getModifiers(node) ?? []).some((modifier) => modifier.kind === kind));
}
