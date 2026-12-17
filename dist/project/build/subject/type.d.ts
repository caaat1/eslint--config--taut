import type { Decision } from '../../../decision/type.ts';
import type { Layer } from '../../../layer/type.ts';
export type ProjectBuildSubject = Readonly<{
    decision: readonly Decision[];
    layer: readonly Layer[];
}>;
