import assert from 'node:assert/strict'
import { test } from 'node:test'

import { builtinRules } from 'eslint/use-at-your-own-risk'

import type { DecisionConvention } from '../(decision)/convention/type.ts'
import { judgeDecisionConvention } from '../(decision)/convention/judge/function.ts'
import type { DecisionConventionJudge } from '../(decision)/convention/judge/type.ts'
import { buildPluginImportXLayer } from '../(plugin)/importX/layer/build/function.ts'
import { isObject } from '../object/is/function.ts'
import { ruleDefaultHand } from '../rule/default/hand/const.ts'

import { buildLayerList } from './list/build/function.ts'
import type { Layer } from './type.ts'

const layers: readonly Layer[] = [
  ...buildLayerList({ engines: '>=0.0.0' }),
  buildPluginImportXLayer({ importOrder: 'byName' }),
  buildPluginImportXLayer({ importOrder: 'none' }),
  buildPluginImportXLayer({ importOrder: 'typesApart' }),
]

const pluginRules = new Map(
  layers
    .flatMap(({ baseline }) => baseline)
    .flatMap((config) => Object.entries(config.plugins ?? {}))
    .flatMap(([namespace, plugin]) =>
      Object.entries(plugin.rules ?? {}).map(
        ([name, rule]): [string, object] => [`${namespace}/${name}`, rule]
      )
    )
)

const conventions: readonly DecisionConvention[] = layers
  .flatMap(({ decision }) => decision)
  .filter((decision) => decision.kind === 'convention')

function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return isObject(value) && !Array.isArray(value)
}

function readRule(rule: string): object | undefined {
  if (rule.includes('/')) {
    return pluginRules.get(rule)
  }

  // eslint-disable-next-line @typescript-eslint/no-deprecated -- no replacement
  return builtinRules.get(rule)
}

function readDefaultOptions(holder: unknown): readonly unknown[] | undefined {
  if (!isObject(holder)) {
    return undefined
  }
  const value: unknown = Reflect.get(holder, 'defaultOptions')
  if (Array.isArray(value)) {
    const list: readonly unknown[] = value
    return list
  }
  return undefined
}

function readPublished(rule: string): readonly unknown[] {
  const found = readRule(rule)
  const onMeta = readDefaultOptions(Reflect.get(found ?? {}, 'meta'))
  const onRule = readDefaultOptions(found)
  return onMeta ?? onRule ?? []
}

function fill(published: unknown, hand: unknown): readonly [unknown] {
  if (isRecord(published) && isRecord(hand)) {
    return [{ ...hand, ...published }]
  }
  return [published]
}

function readDefaults(rule: string): unknown[] {
  const published = readPublished(rule)
  const hand = ruleDefaultHand[rule]?.options ?? []
  return Array.from(
    { length: Math.max(published.length, hand.length) },
    (...[, index]): readonly [unknown] => {
      if (index >= published.length) {
        return [hand[index]]
      }
      return fill(published[index], hand[index])
    }
  ).flat()
}

function judgeWithHand(
  convention: DecisionConvention
): DecisionConventionJudge {
  return judgeDecisionConvention({
    defaults: readDefaults(convention.rule),
    options: convention.options,
  })
}

function judgePublished(
  convention: DecisionConvention
): DecisionConventionJudge {
  return judgeDecisionConvention({
    defaults: readPublished(convention.rule),
    options: convention.options,
  })
}

await test('a convention departs from its rule’s defaults only with a reason', () => {
  const unexplained = conventions
    .filter(({ reason }) => reason === undefined)
    .flatMap((convention) => {
      const { departed, unjudged } = judgeWithHand(convention)
      return [
        ...departed.map((at) => `${convention.rule}: departs at ${at}`),
        ...unjudged.map((at) => `${convention.rule}: no default for ${at}`),
      ]
    })
  assert.deepEqual([...new Set(unexplained)], [])
})

await test('every hand default fills a gap a reasonless convention has', () => {
  const needed = new Set(
    conventions
      .filter(({ reason }) => reason === undefined)
      .filter((convention) => judgePublished(convention).unjudged.length > 0)
      .map(({ rule }) => rule)
  )
  assert.deepEqual(
    Object.keys(ruleDefaultHand).filter((rule) => !needed.has(rule)),
    []
  )
})

await test('every rule with a hand default exists', () => {
  assert.deepEqual(
    Object.keys(ruleDefaultHand).filter((rule) => readRule(rule) === undefined),
    []
  )
})

await test('a hand default says where it was found', () => {
  assert.deepEqual(
    Object.entries(ruleDefaultHand)
      .filter(([, { source }]) => source.trim() === '')
      .map(([rule]) => rule),
    []
  )
})

await test('a reason comes with its date', () => {
  assert.deepEqual(
    conventions
      .filter(
        ({ decided, reason }) =>
          (decided === undefined) !== (reason === undefined)
      )
      .map(({ rule }) => rule),
    []
  )
})
