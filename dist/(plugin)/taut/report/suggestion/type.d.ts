import type { PluginTautReportEdit } from '../edit/type.ts';
export type PluginTautReportSuggestion<T_MessageId extends string> = Readonly<{
    editList: readonly PluginTautReportEdit[];
    messageId: T_MessageId;
}>;
