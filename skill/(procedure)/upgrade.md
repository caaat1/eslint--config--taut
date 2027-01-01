# Upgrade: move a project to a newer taut

A new version can bring new rules, stricter options or newer plugins. That
is the point: the upgrade shows what they see.

## 1. Know what changes

Read the commits between the two tags in taut's repo, and whether its
`peerDependencies` or `overrides` changed.

## 2. Bump

Pull first, then look for a committed lockfile, since the pull can bring
one in:

```sh
git ls-files package-lock.json pnpm-lock.yaml yarn.lock
```

Under `allow-git=root`, changing the tag and running `npm install` fails with
`EALLOWGIT`, because npm compares the new tag with the lockfile's old one.
Both npm ways below remove the old entry first. In either, set the new tag in
`package.json`, and `eslint`, `typescript` and `overrides` to match taut's.

### npm, lockfile not committed

1. Send these to the Recycle Bin: `package-lock.json`,
   `node_modules/.package-lock.json` and
   `node_modules/@fibber/eslint-config-taut`.
2. Run `npm install`, then check the version with
   `npm ls @fibber/eslint-config-taut`.

This rebuilds the lockfile, so other dependencies can move within their
ranges.

### npm, lockfile committed

Never rebuild it beside `node_modules`: npm then lists only this system's
packages and drops most checksums, and `npm ci` can fail on CI.

1. Copy `package.json`, `.npmrc` and the committed `package-lock.json` to an
   empty folder.
2. In the copied lockfile, set the new tag under `packages[""]` and delete the
   entry `node_modules/@fibber/eslint-config-taut`.
3. There, run `npm install --package-lock-only --ignore-scripts`.
4. Copy the lockfile back. If the committed one had its keys sorted, sort them
   again, so the diff shows only what changed.
5. Check that only taut and its own dependencies changed, then run `npm ci`.

### pnpm

Change the tag and run `pnpm install`. pnpm refuses packages younger than a
day and may write a `minimumReleaseAgeExclude` into `pnpm-workspace.yaml` to
get past that. Don't commit it. If the lockfile is committed, CI refuses the
install until the package is old enough, so push after that.

### In all cases

If the install fails with `EBUSY`, the editor's ESLint server holds a file
open. Ask the user to close that project's window.

## 3. Lint

Run the lint script and `taut-check`, then handle each new finding with
`decide.md`. A record that turned stale may mean taut now decides the same:
propose dropping it.

If a finding looks wrong for every project, not only this one, the fix
belongs in taut. Propose it to the user: `release.md`.

Commit the bump with taut's version in the message.
