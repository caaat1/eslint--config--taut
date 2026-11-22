import type { Linter } from 'eslint';
import type { PluginUnicornMirrorBuildSubject } from './subject/type.ts';
export declare function buildPluginUnicornMirror({ language, }: PluginUnicornMirrorBuildSubject): Linter.RulesRecord;
