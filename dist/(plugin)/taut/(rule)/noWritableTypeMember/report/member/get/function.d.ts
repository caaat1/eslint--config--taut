import { type TSESTree } from '@typescript-eslint/utils';
import type { PluginTautReport } from '../../../../../report/type.ts';
import type { PluginTautRuleNoWritableTypeMemberMessageId } from '../../../messageId/type.ts';
type Report = PluginTautReport<PluginTautRuleNoWritableTypeMemberMessageId>;
export declare function getPluginTautRuleNoWritableTypeMemberReportMember(member: TSESTree.TypeElement, text: string): Report | undefined;
export {};
