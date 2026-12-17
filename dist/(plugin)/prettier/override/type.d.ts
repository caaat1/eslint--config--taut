import type { Options } from 'prettier';
export type PluginPrettierOverride = Readonly<{
    files: readonly string[];
    options: Readonly<Options>;
}>;
