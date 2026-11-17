import { isDeepStrictEqual } from 'node:util'

import { ESLint, type Linter } from 'eslint'

import type { ProjectBuildSubject } from '../../project/build/subject/type.ts'
import { buildProjectConfig } from '../../project/config/build/function.ts'
import { compareRules } from '../../rules/compare/function.ts'
import { readRules } from '../../rules/read/function.ts'
import type { Decision } from '../type.ts'

import type { DecisionCheckOwned } from './owned/type.ts'
import type { DecisionCheckSubject } from './subject/type.ts'
import type { DecisionCheck } from './type.ts'
import type { DecisionCheckUndecided } from './undecided/type.ts'
import type { DecisionCheckUnowned } from './unowned/type.ts'

async function readEach(
  options: ESLint.Options,
  files: readonly string[]
): Promise<Linter.RulesRecord[]> {
  const eslint = new ESLint(options)
  return Promise.all(files.map(async (file) => readRules(eslint, file)))
}

function expect(cwd: string, declared: ProjectBuildSubject): ESLint.Options {
  return {
    cwd,
    overrideConfig: buildProjectConfig(declared),
    overrideConfigFile: true,
  }
}

function without(
  { decision, layer }: DecisionCheckSubject,
  removed: Decision
): ProjectBuildSubject {
  return {
    decision: decision.filter((each) => each !== removed),
    layer: layer.map((each) => ({
      ...each,
      decision: each.decision.filter((one) => one !== removed),
    })),
  }
}

function isOn(entry: Linter.RuleEntry | undefined): boolean {
  const [severity] = Array.isArray(entry) ? entry : [entry]
  return severity !== undefined && severity !== 0 && severity !== 'off'
}

function findUnowned(
  decision: Decision,
  files: readonly string[],
  withIt: readonly Linter.RulesRecord[],
  withoutIt: readonly Linter.RulesRecord[]
): DecisionCheckUnowned[] {
  if (decision.kind !== 'handover') {
    return []
  }
  return files.flatMap((file, index) => {
    const handedOver =
      isOn(withoutIt[index]?.[decision.rule]) &&
      !isOn(withIt[index]?.[decision.rule])
    const owned = isOn(withIt[index]?.[decision.by])
    return handedOver && !owned ? [{ decision, file }] : []
  })
}

function isSuperseded(
  owned: readonly DecisionCheckOwned[],
  index: number
): boolean {
  const current = owned[index]
  if (current === undefined) {
    return false
  }
  return owned
    .slice(index + 1)
    .some(
      ({ decision, owner }) =>
        owner !== current.owner && decision.rule === current.decision.rule
    )
}

export async function checkDecision(
  subject: DecisionCheckSubject
): Promise<DecisionCheck> {
  const { actual, cwd, files } = subject
  const [expected, found] = await Promise.all([
    readEach(expect(cwd, subject), files),
    readEach(actual, files),
  ])
  const undecided: DecisionCheckUndecided[] = files.flatMap((file, index) =>
    compareRules(expected[index] ?? {}, found[index] ?? {}).map(
      (difference) => ({ difference, file })
    )
  )
  const owned: DecisionCheckOwned[] = [
    ...subject.layer.flatMap((each, owner) =>
      each.decision.map((decision) => ({ decision, owner }))
    ),
    ...subject.decision.map((decision) => ({
      decision,
      owner: subject.layer.length,
    })),
  ]
  const every = owned.map(({ decision }) => decision)
  const rest = await Promise.all(
    every.map(async (decision) =>
      readEach(expect(cwd, without(subject, decision)), files)
    )
  )
  return {
    stale: every.filter(
      (_decision, index) =>
        isDeepStrictEqual(rest[index], expected) && !isSuperseded(owned, index)
    ),
    undecided,
    unowned: every.flatMap((decision, index) =>
      findUnowned(decision, files, expected, rest[index] ?? [])
    ),
  }
}
