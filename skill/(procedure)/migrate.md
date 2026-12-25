# Migrate: from an older config to taut

Older projects lint with a copied `eslint.config/` folder, or with taut's
predecessor `@fibber/eslint-config` (`layerStrict` and its siblings). The goal
is to keep what was decided for this project and drop the rest.

## 1. Before changing anything

- Look at `git status`. If the project holds uncommitted work, ask the user
  how to keep it apart: the autofix will touch most files.
- Record the findings per rule, so the effect can be shown.
- Save the effective rules of one file per kind (source, test, tool):
  `eslint --print-config <file>`.

## 2. Sort the old exceptions

List every place where the old config turns a rule off or gives it options,
with its comment. Sort each one:

| The old exception                               | Goes                                   |
| ----------------------------------------------- | -------------------------------------- |
| taut decides the same                           | nowhere                                |
| about formatting                                | nowhere: taut's Prettier options rule  |
| a user's decision whose reason still holds here | to the user, proposed as a record      |
| no reason, or a reason that no longer holds     | nowhere; `decide.md` if the rule fires |

A comment's claim is not a fact: check it before carrying its reason over.
**Show the user the sorted list before writing any record.** Old exceptions
are not approved in advance.

## 3. Sort the project's own rules

- taut ships `no-visibility-widening`, `no-readonly-widening` and
  `no-override-for-abstract`: drop the project's copies, or each case is
  reported twice.
- `require-comment-bundle-pair`, from the predecessor, has no successor. Ask
  the user whether the project still needs it.
- Rules only this project needs move into a layer: `rule.md`. If they import
  class helpers from the predecessor, bring those helpers along: taut
  doesn't export its own.

## 4. Replace

1. Install and configure taut: `adopt.md`, steps 1 to 3.
2. Rename the rules in the remaining `eslint-disable` comments (`import/` and
   `@fibber/` prefixes change), and give each one its reason.
3. Send the old config, `.prettierrc` and `.prettierignore` to the Recycle
   Bin. Check first that a folder holds nothing untracked.
4. Uninstall the ESLint plugins, parsers and Prettier that the project's own
   code no longer imports.

## 5. Finish

Work through the findings and verify: `adopt.md`, steps 4 and 5. Report what
became a record, what was dropped and why, and the findings before and
after.
