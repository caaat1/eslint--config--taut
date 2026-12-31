---
name: taut
description: Set up, migrate, upgrade or change linting in Konstantin's projects with his ESLint config taut (@fibber/eslint-config-taut) - every rule on at its strictest, each exception a dated record in eslint.config.ts, kept honest by taut-check. Use whenever a lint rule fires and the fix isn't obvious, a rule should be relaxed, configured or silenced, taut-check reports undecided, stale, outgrown or unowned, a project needs linting set up or still runs an older ESLint config (a copied eslint.config folder, @fibber/eslint-config), taut or a plugin should be upgraded, a project wants a lint rule of its own, or taut itself should change or be released. Applies even when the request only says "ESLint", "lint error", "eslint.config", "formatting" or "Prettier" in one of his projects.
---

# taut

taut turns on every rule of ESLint and its plugins, at the strictest
options. Where a project needs less, a record in its `eslint.config.ts` says
so, with the reason. `taut-check` holds the records to the rules in force.

taut's `README.md` is the reference for the layers, the six kinds of record
and the exports: read `node_modules/@fibber/eslint-config-taut/README.md`,
which matches the version the project has. Where it and this skill disagree,
the README wins; fix the skill.

## The one rule about rules

**Every relaxation is the user's decision, one at a time.** Never turn a
rule off, loosen it, or add an inline disable on your own, not even with a
good reason. A rule that fires is meant to make the user question the
approach first, and that is lost when the exception is already written.

When a rule fires, follow `(procedure)/decide.md`.

## Pick the procedure

| The task                                                      | Read                     |
| ------------------------------------------------------------- | ------------------------ |
| A rule fires, or `taut-check` fails                           | `(procedure)/decide.md`  |
| A project without linting                                     | `(procedure)/adopt.md`   |
| A project on an older config (a copied tree, the old package) | `(procedure)/migrate.md` |
| Move a project to a newer taut                                | `(procedure)/upgrade.md` |
| A rule only one project needs                                 | `(procedure)/rule.md`    |
| Change or release taut itself                                 | `(procedure)/release.md` |

For a brand-new project, the `project-init` skill scaffolds taut already.

## What to know everywhere

- **ESLint is the formatter.** Prettier runs inside it with taut's options.
  Check formatting with the lint script, never with a bare
  `prettier --check`.
- **Every ESLint command needs a flag** to load a TypeScript config:
  `--flag unstable_native_nodejs_ts_config`. `taut-check` sets it itself.
- **Every linted file must be in the `tsconfig.json`.** Otherwise it fails
  with "was not found by the project service". Add it to `include`; don't
  ignore the file.
- **Run `--fix` on the exact files changed**, never on a folder: the user
  keeps work in progress in the tree.
- **The project installs no ESLint plugin and no Prettier.** taut brings
  them, pinned, so that one version of taut means one set of rules.
- **The editor keeps the old config** after a change to `eslint.config.ts`
  or taut. Tell the user to run "ESLint: Restart ESLint Server".
