import type { Decision } from '../../type.ts';
export type DecisionCheckOwned = {
    readonly decision: Decision;
    readonly owner: number;
};
