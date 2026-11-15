import type { Decision } from '../../../decision/type.ts';
import type { Layer } from '../../../layer/type.ts';
export type ProjectBuildSubject = {
    readonly decision: readonly Decision[];
    readonly layer: readonly Layer[];
};
