import type { RuleModule } from '@typescript-eslint/utils/ts-eslint';
import type { PluginTautRuleReadonlyTypeStyleMessageId } from './messageId/type.ts';
import type { PluginTautRuleReadonlyTypeStyleOption } from './option/type.ts';
type MessageId = PluginTautRuleReadonlyTypeStyleMessageId;
type Option = [PluginTautRuleReadonlyTypeStyleOption];
export declare const pluginTautRuleReadonlyTypeStyle: RuleModule<MessageId, Option>;
export {};
