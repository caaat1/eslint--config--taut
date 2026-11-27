export function readPluginTautClassBase(checker, declaration) {
    return checker.getTypeAtLocation(declaration).getBaseTypes() ?? [];
}
