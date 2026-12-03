import { isDeepStrictEqual } from 'node:util'

import { isObject } from '../../../object/is/function.ts'

import type { DecisionConventionJudgeFound } from './found/type.ts'
import type { DecisionConventionJudgeLeaf } from './leaf/type.ts'
import type { DecisionConventionJudgeSubject } from './subject/type.ts'
import type { DecisionConventionJudge } from './type.ts'

function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return isObject(value) && !Array.isArray(value)
}

function findKey(
  record: Readonly<Record<string, unknown>>,
  key: string
): DecisionConventionJudgeFound {
  if (Object.hasOwn(record, key)) {
    return [record[key]]
  }
  return []
}

function findIndex(
  list: readonly unknown[],
  index: number
): DecisionConventionJudgeFound {
  if (index < list.length) {
    return [list[index]]
  }
  return []
}

function judgeAt(
  at: string,
  option: unknown,
  fallback: DecisionConventionJudgeFound
): DecisionConventionJudgeLeaf[] {
  if (fallback.length === 0) {
    return [{ at, verdict: 'unjudged' }]
  }
  const [value] = fallback
  if (isRecord(option) && isRecord(value)) {
    return Object.entries(option).flatMap(([key, sub]) =>
      judgeAt(`${at}.${key}`, sub, findKey(value, key))
    )
  }
  if (isRecord(option) !== isRecord(value)) {
    return [{ at, verdict: 'unjudged' }]
  }
  if (isDeepStrictEqual(option, value)) {
    return [{ at, verdict: 'same' }]
  }
  return [{ at, verdict: 'departed' }]
}

function pick(
  leaves: readonly DecisionConventionJudgeLeaf[],
  verdict: DecisionConventionJudgeLeaf['verdict']
): string[] {
  return leaves.filter((leaf) => leaf.verdict === verdict).map(({ at }) => at)
}

export function judgeDecisionConvention({
  defaults,
  options,
}: DecisionConventionJudgeSubject): DecisionConventionJudge {
  const leaves = options.flatMap((option, index) =>
    judgeAt(`[${String(index)}]`, option, findIndex(defaults, index))
  )
  return {
    departed: pick(leaves, 'departed'),
    unjudged: pick(leaves, 'unjudged'),
  }
}
