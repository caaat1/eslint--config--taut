import { minVersion } from 'semver'

import type { Layer } from '../../../../layer/type.ts'
import { buildEnvironmentNodeApiDecision } from '../../api/decision/build/function.ts'
import { environmentNodeBaseline } from '../../baseline/const.ts'
import { environmentNodeDecision } from '../../decision/const.ts'

import type { EnvironmentNodeLayerBuildSubject } from './subject/type.ts'

export function buildEnvironmentNodeLayer({
  engines,
}: EnvironmentNodeLayerBuildSubject): Layer {
  const oldest = minVersion(engines)
  if (oldest === null) {
    throw new Error(`engines ${engines}: no Node version satisfies it`)
  }
  return {
    baseline: environmentNodeBaseline,
    decision: [
      ...environmentNodeDecision,
      ...buildEnvironmentNodeApiDecision({ line: oldest.major }),
    ],
  }
}
