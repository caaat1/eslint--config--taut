function byModifier(kind: string): readonly string[] {
  return [
    `public-static-${kind}`,
    `protected-static-${kind}`,
    `private-static-${kind}`,
    `#private-static-${kind}`,
    `public-decorated-${kind}`,
    `protected-decorated-${kind}`,
    `private-decorated-${kind}`,
    `public-instance-${kind}`,
    `protected-instance-${kind}`,
    `private-instance-${kind}`,
    `#private-instance-${kind}`,
    `public-abstract-${kind}`,
    `protected-abstract-${kind}`,
    `public-${kind}`,
    `protected-${kind}`,
    `private-${kind}`,
    `#private-${kind}`,
    `static-${kind}`,
    `instance-${kind}`,
    `abstract-${kind}`,
    `decorated-${kind}`,
    kind,
  ]
}

export const pluginTypescriptEslintMemberOrder: readonly string[] = [
  ['signature', 'call-signature'],
  byModifier('field'),
  ['static-initialization'],
  [
    'public-constructor',
    'protected-constructor',
    'private-constructor',
    'constructor',
  ],
  byModifier('accessor'),
  byModifier('get'),
  byModifier('set'),
  byModifier('method'),
].flat()
