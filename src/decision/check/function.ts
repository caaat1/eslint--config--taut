import { isDeepStrictEqual } from 'node:util'

import { ESLint, type Linter } from 'eslint'

import type { ProjectBuildSubject } from '../../project/build/subject/type.ts'
import { buildProjectConfig } from '../../project/config/build/function.ts'
import { compareRules } from '../../rules/compare/function.ts'
import { readRules } from '../../rules/read/function.ts'
import type { Decision } from '../type.ts'

import type { DecisionCheckSubject } from './subject/type.ts'
import type { DecisionCheck } from './type.ts'
import type { DecisionCheckUndecided } from './undecided/type.ts'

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

async function isStale(
  subject: DecisionCheckSubject,
  removed: Decision,
  expected: readonly Linter.RulesRecord[]
): Promise<boolean> {
  const rest = await readEach(
    expect(subject.cwd, without(subject, removed)),
    subject.files
  )
  return isDeepStrictEqual(rest, expected)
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
  const every = [
    ...subject.layer.flatMap((each) => each.decision),
    ...subject.decision,
  ]
  const staleness = await Promise.all(
    every.map(async (decision) => isStale(subject, decision, expected))
  )
  return {
    stale: every.filter((_decision, index) => staleness[index] === true),
    undecided,
  }
}
