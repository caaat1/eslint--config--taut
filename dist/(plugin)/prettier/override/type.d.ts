import type { Options } from 'prettier';
export type PluginPrettierOverride = {
    readonly files: readonly string[];
    readonly options: Readonly<Options>;
};
