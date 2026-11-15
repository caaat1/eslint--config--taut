import { isDeepStrictEqual } from 'node:util'

import { ESLint } from 'eslint'
import type { Linter } from 'eslint'

import { compareRules } from '../../rules/compare/function.ts'
import { readRules } from '../../rules/read/function.ts'
import { buildDecisionConfig } from '../config/build/function.ts'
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

function expect(
  { baseline, cwd }: DecisionCheckSubject,
  decisions: readonly Decision[]
): ESLint.Options {
  return {
    cwd,
    overrideConfig: [...baseline, ...decisions.map(buildDecisionConfig)],
    overrideConfigFile: true,
  }
}

async function isStale(
  subject: DecisionCheckSubject,
  decision: Decision,
  expected: readonly Linter.RulesRecord[]
): Promise<boolean> {
  const others = subject.decisions.filter((each) => each !== decision)
  const without = await readEach(expect(subject, others), subject.files)
  return isDeepStrictEqual(without, expected)
}

export async function checkDecision(
  subject: DecisionCheckSubject
): Promise<DecisionCheck> {
  const { actual, decisions, files } = subject
  const [expected, found] = await Promise.all([
    readEach(expect(subject, decisions), files),
    readEach(actual, files),
  ])
  const undecided: DecisionCheckUndecided[] = files.flatMap((file, index) =>
    compareRules(expected[index] ?? {}, found[index] ?? {}).map(
      (difference) => ({ difference, file })
    )
  )
  const staleness = await Promise.all(
    decisions.map(async (decision) => isStale(subject, decision, expected))
  )
  return {
    stale: decisions.filter((_decision, index) => staleness[index] === true),
    undecided,
  }
}
