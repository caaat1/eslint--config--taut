import { pluginPrettierOption } from '../../../option/const.ts'
import { pluginPrettierConfig } from '../../const.ts'

export function formatPluginPrettierConfigJson(): string {
  const json = JSON.stringify(
    pluginPrettierConfig,
    undefined,
    pluginPrettierOption.tabWidth
  )
  return `${json}\n`
}
