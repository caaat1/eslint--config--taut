import path from 'node:path'
import { isDeepStrictEqual } from 'node:util'

import { ESLint, type Linter } from 'eslint'

import type { DecisionRelaxation } from '../../../(decision)/relaxation/type.ts'
import { buildDecisionConfig } from '../../../decision/config/build/function.ts'
import { compareRules } from '../../../rules/compare/function.ts'
import { readRules } from '../../../rules/read/function.ts'

import type { ProjectOutgrownListSubject } from './subject/type.ts'

type Affected = Readonly<{
  file: string
  rule: readonly string[]
}>

type Round = Readonly<{
  config: readonly Linter.Config[]
  cwd: string
  files: readonly string[]
  relaxation: readonly DecisionRelaxation[]
}>

function splitRound(
  relaxation: readonly DecisionRelaxation[]
): DecisionRelaxation[][] {
  const byTurn = Map.groupBy(
    relaxation,
    ({ rule }, index) =>
      relaxation.slice(0, index).filter((each) => each.rule === rule).length
  )
  return byTurn.values().toArray()
}

function removeRelaxation(
  config: readonly Linter.Config[],
  relaxation: readonly DecisionRelaxation[]
): Linter.Config[] {
  const removed = relaxation.map((each) => buildDecisionConfig(each))
  return config.filter((each) =>
    removed.every((one) => !isDeepStrictEqual(each, one))
  )
}

async function listAffected({
  files,
  relaxation,
  relaxed,
  strict,
}: Readonly<{
  files: readonly string[]
  relaxation: readonly DecisionRelaxation[]
  relaxed: ESLint
  strict: ESLint
}>): Promise<Affected[]> {
  const candidate = new Set(relaxation.map(({ rule }) => rule))
  const every = await Promise.all(
    files.map(async (file) => {
      const [expected, actual] = await Promise.all([
        readRules(strict, file),
        readRules(relaxed, file),
      ])
      const changed = compareRules(expected, actual)
        .map(({ rule }) => rule)
        .filter((rule) => candidate.has(rule))
      return { file, rule: changed }
    })
  )
  return every.filter(({ rule }) => rule.length > 0)
}

async function judgeRound({
  config,
  cwd,
  files,
  relaxation,
}: Round): Promise<DecisionRelaxation[]> {
  const ruleSet = new Set(relaxation.map(({ rule }) => rule))
  const relaxed = new ESLint({
    cwd,
    overrideConfig: [...config],
    overrideConfigFile: true,
  })
  const strict = new ESLint({
    cwd,
    overrideConfig: removeRelaxation(config, relaxation),
    overrideConfigFile: true,
    passOnNoPatterns: true,
    ruleFilter: ({ ruleId }): boolean => ruleSet.has(ruleId),
  })
  const affected = await listAffected({ files, relaxation, relaxed, strict })
  const byPath = new Map(
    affected.map(({ file, rule }) => [path.join(cwd, file), rule])
  )
  const resultList = await strict.lintFiles(byPath.keys().toArray())
  const needed = new Set(
    resultList.flatMap(({ filePath, messages }) => {
      const rule = byPath.get(filePath) ?? []
      const found = new Set(messages.map(({ ruleId }) => ruleId))
      if (messages.some(({ fatal }) => fatal ?? false)) {
        return rule
      }
      return rule.filter((each) => found.has(each))
    })
  )
  const judged = new Set(affected.flatMap(({ rule }) => rule))
  return relaxation.filter(({ rule }) => judged.has(rule) && !needed.has(rule))
}

export async function listProjectOutgrown({
  config,
  cwd,
  decision,
  files,
}: ProjectOutgrownListSubject): Promise<DecisionRelaxation[]> {
  const relaxation = decision.filter((each) => each.kind === 'relaxation')
  const every = await Promise.all(
    splitRound(relaxation).map(
      async (round) =>
        await judgeRound({ config, cwd, files, relaxation: round })
    )
  )
  const outgrown = new Set(every.flat())
  return relaxation.filter((each) => outgrown.has(each))
}
