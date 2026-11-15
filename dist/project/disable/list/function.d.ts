import type { ProjectDisable } from '../type.ts';
import type { ProjectDisableListSubject } from './subject/type.ts';
export declare function listProjectDisable({ cwd, files, }: ProjectDisableListSubject): Promise<ProjectDisable[]>;
