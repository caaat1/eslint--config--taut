# Decide: a rule fires, or taut-check fails

## A rule fires

1. **Read the rule's documentation** for what it guards against. Don't
   explain it from its name.
2. **Look for the code that satisfies it.** Most findings end here. Judge the
   result: does the code read better, the same, or worse?
3. If the code gets better or stays as good, change it and move on.
4. If satisfying the rule is impossible or clearly makes the code worse,
   **stop and ask the user**. Give them:
   - what the rule guards against, and whether that risk exists here
   - the code that would satisfy it, shown, and what is wrong with it
   - the narrowest relaxation that would do, and what it loses
   - your recommendation
5. After their answer, write the record. Never carry a relaxation over from
   another project: the reason has to hold here.

When a `jsdoc/require-*` rule fires, don't satisfy it with a comment: the
user's code carries none. Bring it to them as a decision.

### From narrow to wide

1. One line: `// eslint-disable-next-line <rule> -- <reason>`. The only
   inline directive taut allows; `taut-check` lists each one.
2. An option that lets one case through, keeping the rule on.
3. The rule off for named files.
4. The rule off for the project.

## Write the record

It goes in the `decision` list of `buildProject`. The README's "Decisions"
section says which of the six kinds fits. A relaxation:

```ts
{
  decided: '2026-12-24',
  entry: ['error', { checkSiblingsOnly: true }],
  files: ['CHANGELOG.md'],
  kind: 'relaxation',
  lesson:
    'a format that repeats its section names under every entry needs ' +
    'them unique within the entry, not across the file',
  reason:
    'every version has its own Added, Changed and Fixed sections; ' +
    'checking siblings still catches one doubled within a version',
  rule: 'markdown/no-duplicate-headings',
}
```

- `reason` is why this project needs it, in the user's terms. `lesson` is
  what the rule taught, true beyond this project.
- `entry` replaces the rule's whole setting. To loosen one option and keep
  the rest, find the entry taut sets and pass it to `extendRuleEntry`.
- **Without `files`, a record applies to every linted file, JSON and
  Markdown included.** For a code rule, name the files, or use
  `files: [...fileCode]`.
- A rule that takes a project's own list (`no-restricted-syntax`,
  `n/no-process-env`) gets a `policy`, not a relaxation.

Then run the lint script and `taut-check`.

## taut-check fails

| It says     | It means                                                  | Do                                                                      |
| ----------- | --------------------------------------------------------- | ----------------------------------------------------------------------- |
| `undecided` | a rule's setting comes from neither a layer nor a record  | move the setting into a record, or a rule of the project's into a layer |
| `stale`     | the record changes no setting on any file                 | fix `files` if a rename broke it; otherwise propose dropping the record |
| `outgrown`  | with the relaxation removed, its rule reports nothing     | propose dropping the record, or narrowing its `files`                   |
| `unowned`   | a rule was handed over to another one, which is off there | turn the owner on, or revisit the handover with the user                |

**Stale is about settings, outgrown about code.** Only relaxations are judged
against the code, and each as a whole: one that covers ten files and is needed
in one passes. To narrow such a record, take it out, lint the files it covers,
put it back, and propose the files that had findings.
