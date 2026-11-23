export function buildFileCodeTest(glob: readonly string[]): string[] {
  return glob.map((each) => each.replace('**/*.', '**/*.test.'))
}
