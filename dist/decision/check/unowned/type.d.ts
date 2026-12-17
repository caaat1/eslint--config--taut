import type { DecisionHandover } from '../../../(decision)/handover/type.ts';
export type DecisionCheckUnowned = Readonly<{
    decision: DecisionHandover;
    file: string;
}>;
