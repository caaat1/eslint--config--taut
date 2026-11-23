import { fileCode } from "../../../../../(file)/code/const.js";
const order = 'import-x/order';
const bySource = [
    'builtin',
    'external',
    'internal',
    'parent',
    'sibling',
    'index',
];
function orderBy(options) {
    return {
        files: [...fileCode],
        kind: 'convention',
        options: [{ alphabetize: { order: 'ignore' }, ...options }],
        rule: order,
    };
}
const handOverSortImports = {
    by: order,
    decided: '2026-11-17',
    files: [...fileCode],
    kind: 'handover',
    reason: 'import order has one owner: import-x/order holds the order the house ' +
        'chose, groups by source included',
    rule: 'sort-imports',
};
export function buildPluginImportXOrderDecision(variant) {
    const byVariant = {
        byName: [
            orderBy({ groups: bySource, 'newlines-between': 'always' }),
            {
                files: [...fileCode],
                kind: 'convention',
                options: [
                    {
                        allowSeparatedGroups: true,
                        ignoreCase: true,
                        ignoreDeclarationSort: false,
                        ignoreMemberSort: true,
                        memberSyntaxSortOrder: ['none', 'all', 'multiple', 'single'],
                    },
                ],
                rule: 'sort-imports',
            },
        ],
        groups: [
            orderBy({ groups: bySource, 'newlines-between': 'always' }),
            handOverSortImports,
        ],
        none: [
            orderBy({ groups: [], named: false, 'newlines-between': 'ignore' }),
            handOverSortImports,
        ],
        typesApart: [
            orderBy({ groups: [...bySource, 'type'], 'newlines-between': 'always' }),
            handOverSortImports,
        ],
    };
    return byVariant[variant];
}
