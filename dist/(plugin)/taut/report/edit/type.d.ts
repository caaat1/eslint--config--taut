import type { PluginTautReportRange } from '../range/type.ts';
export type PluginTautReportEdit = Readonly<{
    range: PluginTautReportRange;
    text: string;
}>;
