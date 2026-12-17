import type { Decision } from '../../type.ts';
export type DecisionCheckOwned = Readonly<{
    decision: Decision;
    owner: number;
}>;
