import type { DecisionCheck } from '../../decision/check/type.ts';
export type ProjectCheck = Readonly<{
    check: DecisionCheck;
    configFile: string;
    files: readonly string[];
}>;
