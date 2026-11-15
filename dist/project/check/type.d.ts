import type { DecisionCheck } from '../../decision/check/type.ts';
export type ProjectCheck = {
    readonly check: DecisionCheck;
    readonly configFile: string;
    readonly files: readonly string[];
};
