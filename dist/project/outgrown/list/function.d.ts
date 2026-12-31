import type { DecisionRelaxation } from '../../../(decision)/relaxation/type.ts';
import type { ProjectOutgrownListSubject } from './subject/type.ts';
export declare function listProjectOutgrown({ config, cwd, decision, files, }: ProjectOutgrownListSubject): Promise<DecisionRelaxation[]>;
