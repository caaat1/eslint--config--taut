import type { DecisionRelaxation } from '../../(decision)/relaxation/type.ts';
import type { DecisionCheck } from '../../decision/check/type.ts';
export type ProjectCheck = Readonly<{
    check: DecisionCheck;
    configFile: string;
    files: readonly string[];
    outgrown: readonly DecisionRelaxation[];
}>;
