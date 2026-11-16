import type { DecisionConvention } from '../(decision)/convention/type.ts'
import type { DecisionHandover } from '../(decision)/handover/type.ts'
import type { DecisionMeasure } from '../(decision)/measure/type.ts'
import type { DecisionPolicy } from '../(decision)/policy/type.ts'
import type { DecisionRelaxation } from '../(decision)/relaxation/type.ts'
import type { DecisionTightening } from '../(decision)/tightening/type.ts'

export type Decision =
  | DecisionConvention
  | DecisionHandover
  | DecisionMeasure
  | DecisionPolicy
  | DecisionRelaxation
  | DecisionTightening
