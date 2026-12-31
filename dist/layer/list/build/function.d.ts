import type { Layer } from 'eslint-decision';
import type { LayerListBuildSubject } from './subject/type.ts';
export declare function buildLayerList({ engines, importOrder, }: LayerListBuildSubject): Layer[];
