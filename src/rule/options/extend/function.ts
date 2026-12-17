import { isObject } from '../../../object/is/function.ts'

function isPlainObject(
  value: unknown
): value is Readonly<Record<string, unknown>> {
  return isObject(value) && !Array.isArray(value)
}

export function extendRuleOptions(
  options: readonly unknown[],
  extra: Readonly<Record<string, unknown>>
): unknown[] {
  if (Object.keys(extra).length === 0) {
    return [...options]
  }
  const last = options.at(-1)
  if (isPlainObject(last)) {
    return [...options.slice(0, -1), { ...last, ...extra }]
  }
  return [...options, extra]
}
