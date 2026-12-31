# Release: change taut itself

taut's repo is `caaat1/eslint--config--taut`, public. A change there reaches
every project that upgrades, so **agree on it with the user first**.

## Does it belong in taut?

Only if its reason holds for every project. Write the reason first: if it
names one project or one kind of code, it is that project's record.

The records, the check and `taut-check`'s output live in `eslint-decision`
(`caaat1/npm--eslint-decision`, folder `eslint/decision`). Change them there,
publish it, then raise its version in taut's `package.json` and
`THIRD_PARTY_NOTICES.md`.

## Change

- A rule's setting is a record in the `decision` list of its plugin's layer,
  the same six kinds as in a project.
- A convention that departs from the rule's default needs a reason; a test
  checks it.
- A new export goes in `src/index.ts`. A new layer also goes in
  `buildLayerList`: the order matters, since later layers win.
- Update the README, and this skill if a procedure changes.

## Check

Run all of these in taut's repo:

```sh
npm run type-check
npm run lint
npm test
npm run build:dist
```

`dist/` is committed, because projects install taut straight from GitHub.
Commit the rebuilt files with the change. The build never deletes: after a
rename or a removal, recycle the output of the old file yourself.

## Release

Any change to the set of rules is a new version, a plugin's upgrade included:

1. Set the version in `package.json` and commit it alone, as
   `Release taut <version>`.
2. Tag that commit `v<version>`, then push the commit and the tag.
3. Move the projects over one at a time, when the user wants it:
   `upgrade.md`.
