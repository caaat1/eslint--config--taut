import type { PluginTautReportEdit } from './edit/type.ts';
import type { PluginTautReportRange } from './range/type.ts';
import type { PluginTautReportSuggestion } from './suggestion/type.ts';
export type PluginTautReport<T_MessageId extends string> = Readonly<{
    data: Readonly<Record<string, string>>;
    editList: readonly PluginTautReportEdit[];
    messageId: T_MessageId;
    range: PluginTautReportRange;
    suggestionList: readonly PluginTautReportSuggestion<T_MessageId>[];
}>;
