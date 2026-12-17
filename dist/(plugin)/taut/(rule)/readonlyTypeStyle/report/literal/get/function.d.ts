import type { TSESTree } from '@typescript-eslint/utils';
import type { PluginTautReport } from '../../../../../report/type.ts';
import type { PluginTautRuleReadonlyTypeStyleMessageId } from '../../../messageId/type.ts';
type Report = PluginTautReport<PluginTautRuleReadonlyTypeStyleMessageId>;
export declare function getPluginTautRuleReadonlyTypeStyleReportLiteral(node: TSESTree.TSTypeLiteral, text: string): readonly Report[];
export {};
