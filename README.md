# taut

ESLint at full strictness. Every rule of ESLint and of the plugins taut
carries is on, at its strictest options. Wherever a project needs less,
it says so in a record that carries the reason and what the rule taught,
and a check keeps those records honest.

## What it holds

taut is built from layers, each a baseline of rules and the decisions
taken on it:

- ESLint's core rules
- typescript-eslint, unicorn, import-x, promise, security, regexp,
  de-morgan, jsdoc, perfectionist and eslint-comments
- the Node environment, shaped by the project's `engines`, and
  eslint-plugin-n
- formatting: Prettier inside ESLint, with ESLint Stylistic for what
  Prettier leaves
- JSON, JSONC, JSON5 and Markdown
- taut's own rules, under `taut/`, for what TypeScript leaves open in
  class hierarchies: `no-visibility-widening` (a member keeps the
  narrowest visibility an ancestor declares), `no-readonly-widening` (a
  property keeps an ancestor's `readonly`) and `no-override-for-abstract`
  (`override` only replaces a concrete member, never implements an
  abstract one); and in object types: `no-writable-type-member` (every
  member of a type literal or an interface, every mapped type and every
  `Record` is readonly) and `readonly-type-style` (one way to make an
  object type readonly: `wrap`, the default, wraps it whole in
  `Readonly<>`, so a member added later can't be left writable;
  `keyword` marks each member)
- a role for test files

A later layer may decide again what an earlier one set, so the order
matters. `buildLayerList` returns the layers in the house order.

## Requirements

- Node `^22.22.2 || ^24.15.0 || >=26.0.0`
- ESLint `^10.15.0` and TypeScript `~6.0.3`, as peers
- a `tsconfig.json`, for typed linting

## Setup

Install taut beside its peers, then write `eslint.config.ts`:

```ts
import type { Linter } from 'eslint'

import {
  type Project,
  buildLayerList,
  buildProject,
} from '@fibber/eslint-config-taut'

import packageJson from './package.json' with { type: 'json' }

const taut: Project = buildProject({
  decision: [],
  layer: buildLayerList({ engines: packageJson.engines.node }),
})

const config: Linter.Config[] = [...taut.config]

export { taut }
export default config
```

ESLint loads a TypeScript config natively behind a flag:

```sh
eslint --flag unstable_native_nodejs_ts_config .
```

Export the project as `taut`, beside the config: the check below reads
it.

### Prettier outside ESLint

taut runs Prettier inside ESLint with its own options and never reads a
project's Prettier config. Prettier run on its own (its CLI, an editor
extension) finds no config and falls back to its defaults, which
disagree. Give it taut's options with one key in `package.json`:

```json
{
  "prettier": "@fibber/eslint-config-taut/prettier.json"
}
```

The build writes `prettier.json` from `pluginPrettierConfig`, the
options with their JSON and Markdown overrides. Tests hold the shipped
file equal to it, and what Prettier resolves from it equal to what
ESLint applies to each kind of file. Being data, it needs no config
code in the project, and so no lint exception.

## Decisions

The records, the layers' shape and the check come from
[eslint-decision](https://github.com/caaat1/npm--eslint-decision), which
works with any flat config. taut brings the rules and the decisions on them,
and re-exports what a project needs, so nothing is imported from there.

A project's `decision` list holds its records. Each names a rule, may
scope itself to `files`, and is one of six kinds:

| Kind         | What it does                                      | Carries                      |
| ------------ | ------------------------------------------------- | ---------------------------- |
| `relaxation` | sets a rule below its strictest                   | the entry, reason, lesson    |
| `tightening` | sets a rule above the baseline                    | the entry, reason, lesson    |
| `convention` | picks one of a rule's equally strict styles       | the options, reason when due |
| `measure`    | sets a size limit                                 | the options, reason          |
| `policy`     | fills a rule's project-specific list              | the options, reason          |
| `handover`   | turns a rule off because another one owns its job | the owner, reason            |

Every record but a convention is dated with `decided`. A convention
carries a `reason`, dated with `decided`, when its style departs from
the rule's documented default or costs something lasting; a pick
between styles that cost nothing carries only its options. No test can
tell a departure: many plugins publish no defaults, or publish them
incompletely, so the reason is the author's to give.

```ts
{
  decided: '2026-11-24',
  entry: 'off',
  files: ['src/project/read/function.ts'],
  kind: 'relaxation',
  lesson: 'a module whose job is to load by path cannot name it ahead',
  reason: 'the check loads the project’s config from the path it is given',
  rule: 'import-x/no-dynamic-require',
}
```

`extendRuleEntry` adds options to an entry a layer already sets, so a
relaxation can loosen one option and keep the rest.

## The check

`taut-check` runs in a project's root, reads the exported `taut` and
compares the rules in force on every file the project's ESLint config
covers, with the records and without each one. It fails when:

- a file's rules differ from what the layers and records decide
  (undecided)
- removing one of the project's records changes no file's rules (stale)
- one of the project's relaxations is no longer needed: with it removed,
  its rule reports nothing in the files it covers (outgrown)
- a handover's owner is off where the rule was handed over (unowned)

It also lists every inline `eslint-disable-next-line` with its reason,
the one directive the layers allow.

```sh
npx taut-check
```

The check loads an `eslint.config.ts` itself, passing ESLint the
`unstable_native_nodejs_ts_config` flag, so it needs no environment
variable and runs alike from any shell, npm scripts on Windows
included. `checkProject` is the same check as a function.

## Exports

The package's one entry exports `buildProject`, `buildLayerList`,
every layer and layer builder, the record types, `extendRuleEntry`, the
file globs the layers scope to, each plugin's namespace and
`checkProject`.

## License

Apache-2.0, copyright 2026 Konstantin Golov: see [LICENSE](LICENSE) and
[NOTICE](NOTICE). taut bundles no third-party code; the packages it
depends on are listed with their licenses in
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
