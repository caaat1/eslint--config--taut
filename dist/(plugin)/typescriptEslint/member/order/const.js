function byModifier(kind) {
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
    ];
}
// The keys' order is the member order.
const byKind = {
    signature: ['signature', 'call-signature'],
    field: byModifier('field'),
    staticInitialization: ['static-initialization'],
    constructor: [
        'public-constructor',
        'protected-constructor',
        'private-constructor',
        'constructor',
    ],
    accessor: byModifier('accessor'),
    get: byModifier('get'),
    set: byModifier('set'),
    method: byModifier('method'),
};
export const pluginTypescriptEslintMemberOrder = Object.values(byKind).flat();
