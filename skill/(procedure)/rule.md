# Rule: a lint rule only one project needs

First ask whether an existing rule can do it. `no-restricted-syntax` with a
selector, as a `policy` record, covers most "never write this" wishes without
new code.

## Put it in a layer

A project's own rule goes into a layer beside taut's. In a plain config
object after `...taut.config` it would work, but `taut-check` would report it
as `undecided`.

```ts
import {
  type Layer,
  type Project,
  buildLayerList,
  buildProject,
} from '@fibber/eslint-config-taut'

const ownLayer: Layer = {
  baseline: [
    {
      files: ['src/**/*.ts'],
      plugins: { own: { rules: { 'no-something': ruleNoSomething } } },
      rules: { 'own/no-something': 'error' },
    },
  ],
  decision: [],
}

const taut: Project = buildProject({
  decision: [],
  layer: [...buildLayerList({ engines: packageJson.engines.node }), ownLayer],
})
```

## Write and test it

- taut's own rules are the model: `src/(plugin)/taut/(rule)/` in its repo,
  each with its test beside it.
- A rule that needs types imports `@typescript-eslint/utils`. Pin it to the
  exact version taut pins, so npm installs one copy: two copies of a library
  are two types.
- Let a crashing rule crash. One that catches its own error and logs it
  reports nothing, and looks like clean code.
- Test valid and invalid code. Then break the rule's key condition and see a
  test fail, or the test proves nothing.

When a second project wants the rule, propose moving it into taut.
