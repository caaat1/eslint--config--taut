# Adopt: linting in a project without it

## 1. Check the ground

- `package.json` has `"type": "module"` and `engines.node`. taut shapes the
  Node rules by `engines`, so it must state what the project supports. Ask
  the user if it is missing.
- One `tsconfig.json` covers every file to lint: the source, the tests, the
  tools and `eslint.config.ts`. A build that emits only the source gets its
  own `tsconfig.build.json` extending it.

## 2. Install

Find taut's newest tag, and the ESLint and TypeScript versions its
`peerDependencies` ask for:

```sh
gh api repos/caaat1/eslint--config--taut/tags --jq '.[0].name'
```

Then, with npm:

1. Put `allow-git=root` in `.npmrc`: taut installs from GitHub.
2. Copy taut's own `overrides` (its `package.json`) into the project's. npm
   applies overrides only from the root project.
3. Install, `eslint` and `typescript` pinned exactly:

```sh
npm install --save-dev "@fibber/eslint-config-taut@github:caaat1/eslint--config--taut#<tag>"
npm install --save-dev --save-exact eslint@<version> typescript@<version>
```

If npm asks to approve an install script, ask the user.

## 3. Configure

`eslint.config.ts` is the one in the README's "Setup", with an empty
`decision` list. Put generated output in an ignores-only object before
`...taut.config`:

```ts
const config: Linter.Config[] = [{ ignores: ['dist/'] }, ...taut.config]
```

In `package.json`:

```json
{
  "prettier": "@fibber/eslint-config-taut/prettier.json",
  "scripts": {
    "lint": "eslint --flag unstable_native_nodejs_ts_config --max-warnings 0 .",
    "lint:fix": "npm run lint -- --fix",
    "lint:taut": "taut-check"
  }
}
```

Don't add `--cache`: typed rules depend on other files, so a cached result
can be wrong. Run `lint` and `lint:taut` in the project's `validate` script.

In `.vscode/settings.json`, let ESLint format on save:

```json
{
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "always",
    "source.fixAll.prettier": "never"
  },
  "editor.formatOnSave": false,
  "eslint.options": {
    "flags": ["unstable_native_nodejs_ts_config"]
  }
}
```

## 4. Work through the first run

Expect many findings. Commit the autofix separately from the rest, so the
formatting doesn't hide the changes that matter. Then count what is left per
rule (`--format json`) and go rule by rule with `decide.md`. Fix what the
code can satisfy first, and bring the user only what is left, one rule at a
time.

taut has no browser layer. A finding that only makes sense in Node, in code
that runs in a browser, is a decision for the user too.

## 5. Verify

- The lint script and `taut-check` pass.
- Break one file of each kind on purpose (an unused variable) and see it
  reported. Restore it from a copy.
- Ask the user to restart the ESLint server in the editor.
