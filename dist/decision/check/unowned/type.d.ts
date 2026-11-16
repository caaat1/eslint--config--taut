import type { DecisionHandover } from '../../../(decision)/handover/type.ts';
export type DecisionCheckUnowned = {
    readonly decision: DecisionHandover;
    readonly file: string;
};
