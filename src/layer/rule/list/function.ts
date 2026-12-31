import type { Layer } from 'eslint-decision'

export function listLayerRule({ baseline, decision }: Layer): string[] {
  const setting = new Set(['convention', 'measure', 'policy'])
  const fromBaseline = baseline.flatMap((config) =>
    Object.keys(config.rules ?? {})
  )
  const fromDecision = decision
    .filter(({ kind }) => setting.has(kind))
    .map(({ rule }) => rule)
  return [...new Set([...fromBaseline, ...fromDecision])].toSorted(
    (left, right) => left.localeCompare(right)
  )
}
