import { decisionConventionReasonMixed, decisionConventionReasonStyle, } from "../../../(decision)/convention/(reason)/index.js";
import { booleanNamePrefix } from "../../../boolean/name/prefix/const.js";
import { coreDecision } from "../../../core/decision/const.js";
import { isObject } from "../../../object/is/function.js";
import { extendRuleEntry } from "../../../rule/entry/extend/function.js";
import { splitRuleEntry } from "../../../rule/entry/split/function.js";
import { pluginTypescriptEslintBaseline } from "../baseline/const.js";
import { pluginTypescriptEslintFile } from "../file/const.js";
import { pluginTypescriptEslintMemberOrder } from "../member/order/const.js";
import { pluginTypescriptEslintNamespace } from "../namespace/const.js";
const decided = '2026-11-15';
const prefix = `${pluginTypescriptEslintNamespace}/`;
function convention(rule, ...options) {
    return { kind: 'convention', options, rule: `${prefix}${rule}` };
}
function readBaselineEntry(rule) {
    const entry = pluginTypescriptEslintBaseline.rules?.[`${prefix}${rule}`];
    if (entry === undefined) {
        throw new Error(`${rule}: not in the baseline`);
    }
    return entry;
}
function readCoreRelaxation(rule) {
    const found = coreDecision.find((decision) => decision.rule === rule && decision.kind === 'relaxation');
    if (found?.kind !== 'relaxation') {
        throw new Error(`${rule}: no core relaxation to mirror`);
    }
    return found;
}
function readOptions(entry) {
    const [, options] = splitRuleEntry(entry);
    if (isObject(options)) {
        return Object.fromEntries(Object.entries(options));
    }
    return {};
}
function mirrorCoreRelaxation(rule) {
    const core = readCoreRelaxation(rule);
    return {
        ...core,
        entry: extendRuleEntry(readBaselineEntry(rule), readOptions(core.entry)),
        files: [...pluginTypescriptEslintFile],
        rule: `${prefix}${rule}`,
    };
}
const namingConventionOption = [
    {
        format: ['camelCase'],
        leadingUnderscore: 'forbid',
        selector: 'default',
        trailingUnderscore: 'forbid',
    },
    { format: ['camelCase', 'PascalCase'], selector: 'import' },
    {
        format: ['camelCase', 'UPPER_CASE'],
        leadingUnderscore: 'forbid',
        selector: 'variable',
        trailingUnderscore: 'forbid',
    },
    { format: ['PascalCase'], selector: 'typeLike' },
    { format: ['PascalCase'], prefix: ['T_'], selector: 'typeParameter' },
    {
        format: ['camelCase', 'PascalCase'],
        selector: ['objectLiteralMethod', 'objectLiteralProperty'],
    },
    {
        // eslint-disable-next-line unicorn/no-null -- null skips format checks
        format: null,
        modifiers: ['requiresQuotes'],
        selector: ['objectLiteralMethod', 'objectLiteralProperty', 'typeProperty'],
    },
    {
        format: ['PascalCase'],
        prefix: [...booleanNamePrefix],
        selector: ['classProperty', 'parameterProperty', 'typeProperty'],
        types: ['boolean'],
    },
];
const byKind = {
    convention: [
        convention('array-type', { default: 'array', readonly: 'array' }),
        convention('class-literal-property-style', 'fields'),
        convention('consistent-generic-constructors', 'constructor'),
        convention('consistent-indexed-object-style', 'record'),
        {
            decided: '2026-11-27',
            kind: 'convention',
            options: ['type'],
            reason: 'only a type alias states every shape: unions, tuples, primitives, ' +
                'mapped and conditional types; with `interface` object shapes ' +
                'become interfaces and the rest stays types, two styles. ' +
                'It gives up polymorphic `this`, which a generic self parameter ' +
                'stands in for, and declaration merging, which a disable on the ' +
                'line allows where a global type must grow',
            rule: `${prefix}consistent-type-definitions`,
        },
        {
            ...convention('consistent-type-exports', {
                fixMixedExportsWithInlineTypeSpecifier: true,
            }),
            ...decisionConventionReasonStyle,
        },
        {
            ...convention('consistent-type-imports', {
                disallowTypeAnnotations: true,
                fixStyle: 'inline-type-imports',
                prefer: 'type-imports',
            }),
            ...decisionConventionReasonStyle,
        },
        convention('member-ordering', {
            default: { memberTypes: [...pluginTypescriptEslintMemberOrder] },
        }),
        {
            ...convention('naming-convention', ...namingConventionOption),
            ...decisionConventionReasonMixed,
        },
        convention('parameter-properties', { allow: [], prefer: 'class-property' }),
        {
            ...convention('return-await', 'always'),
            ...decisionConventionReasonStyle,
        },
    ],
    handover: [
        {
            by: `${prefix}switch-exhaustiveness-check`,
            decided,
            kind: 'handover',
            reason: 'switch-exhaustiveness-check owns the default case in TypeScript: ' +
                'it demands a default outside unions and forbids a needless one ' +
                'inside them, where default-case would demand one',
            rule: 'default-case',
        },
    ],
    policy: [
        {
            decided,
            kind: 'policy',
            options: [],
            reason: 'a project lists its own',
            rule: `${prefix}no-restricted-types`,
        },
    ],
    relaxation: [
        mirrorCoreRelaxation('no-magic-numbers'),
        {
            decided: '2026-11-23',
            entry: extendRuleEntry(readBaselineEntry('explicit-function-return-type'), { allowTypedFunctionExpressions: true }),
            kind: 'relaxation',
            lesson: 'a type stated twice can drift; state it where it is decided',
            reason: 'a callback’s type is set where it is passed, and ' +
                'isolatedDeclarations already makes every exported function state ' +
                'its return type; a return type on each callback would restate the ' +
                'receiver’s',
            rule: `${prefix}explicit-function-return-type`,
        },
        {
            decided: '2026-11-23',
            entry: extendRuleEntry(readBaselineEntry('prefer-readonly-parameter-types'), { ignoreInferredTypes: true }),
            kind: 'relaxation',
            lesson: 'a rule about declared types reaches only what the code declares',
            reason: 'a callback’s parameters take their types from its receiver, such ' +
                'as an array’s element or a library’s message; the callback cannot ' +
                'declare them readonly, only the receiver can',
            rule: `${prefix}prefer-readonly-parameter-types`,
        },
        {
            decided,
            entry: 'off',
            files: [...pluginTypescriptEslintFile],
            kind: 'relaxation',
            lesson: 'a check written for one language’s scopes misjudges another’s; ' +
                'where the compiler guarantees the same check, it is the better ' +
                'checker',
            reason: 'no-undef knows neither TypeScript’s types nor its declared ' +
                'globals, so it reports names that exist; the compiler reports ' +
                'every undefined name itself',
            rule: 'no-undef',
        },
        {
            decided,
            entry: extendRuleEntry(readBaselineEntry('dot-notation'), {
                allowIndexSignaturePropertyAccess: true,
            }),
            kind: 'relaxation',
            lesson: 'the bracket form marks a key that may be missing, and with ' +
                'noUncheckedIndexedAccess the compiler then checks it',
            reason: 'the tsconfig’s noPropertyAccessFromIndexSignature demands ' +
                'bracket access on an index signature, which this option would ' +
                'forbid',
            rule: `${prefix}dot-notation`,
        },
    ],
};
export const pluginTypescriptEslintDecision = Object.values(byKind)
    .flat()
    .map((decision) => ({
    ...decision,
    files: decision.files ?? [...pluginTypescriptEslintFile],
}));
