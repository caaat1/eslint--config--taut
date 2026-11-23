export function buildFileCodeTest(glob) {
    return glob.map((each) => each.replace('**/*.', '**/*.test.'));
}
