# Upgrade: move a project to a newer taut

A new version can bring new rules, stricter options or newer plugins. That
is the point: the upgrade shows what they see.

## 1. Know what changes

Read the commits between the two tags in taut's repo, and whether its
`peerDependencies` or `overrides` changed.

## 2. Bump

Under `allow-git=root`, changing the tag and running `npm install` fails with
`EALLOWGIT`, because npm compares the new tag with the lockfile's old one.
So:

1. Set the new tag in `package.json`, and `eslint`, `typescript` and
   `overrides` to match taut's.
2. Send these to the Recycle Bin: `package-lock.json`,
   `node_modules/.package-lock.json` and
   `node_modules/@fibber/eslint-config-taut`.
3. Run `npm install`, then check the version with
   `npm ls @fibber/eslint-config-taut`.

This rebuilds the lockfile, so other dependencies can move within their
ranges. If the project commits its lockfile, tell the user first.

If the install fails with `EBUSY`, the editor's ESLint server holds a file
open. Ask the user to close that project's window.

## 3. Lint

Run the lint script and `taut-check`, then handle each new finding with
`decide.md`. A record that turned stale may mean taut now decides the same:
propose dropping it.

If a finding looks wrong for every project, not only this one, the fix
belongs in taut. Propose it to the user: `release.md`.

Commit the bump with taut's version in the message.
