import type { Linter } from 'eslint'
import plugin from 'eslint-plugin-unicorn'

import { fileCodeJs } from '../../../../(file)/(code)/js/const.ts'
import { readDecisionEntry } from '../../../../decision/entry/read/function.ts'
import { pluginUnicornLayer } from '../../layer/const.ts'
import { pluginUnicornNamespace } from '../../namespace/const.ts'

import type { PluginUnicornMirrorBuildSubject } from './subject/type.ts'

const prefix = `${pluginUnicornNamespace}/`
const languageCode = 'js/js'

function isForCode(
  files: readonly (string | readonly string[])[] | undefined
): boolean {
  return (
    files === undefined ||
    files.some((glob) => typeof glob === 'string' && fileCodeJs.includes(glob))
  )
}

function isSupported(name: string, language: string): boolean {
  const languages: unknown = plugin.rules?.[name]?.meta?.languages
  if (!Array.isArray(languages)) {
    return language === languageCode
  }
  return languages.includes('*') || languages.includes(language)
}

function readCodeEntry(rule: string): Linter.RuleEntry | undefined {
  const fromBaseline = pluginUnicornLayer.baseline
    .filter((config) => isForCode(config.files))
    .map((config) => config.rules?.[rule])
    .findLast((entry) => entry !== undefined)
  const fromDecision = pluginUnicornLayer.decision
    .filter((decision) => decision.rule === rule && isForCode(decision.files))
    .map((decision) => readDecisionEntry(decision))
    .at(-1)
  return fromDecision ?? fromBaseline
}

export function buildPluginUnicornMirror({
  language,
}: PluginUnicornMirrorBuildSubject): Linter.RulesRecord {
  return Object.fromEntries(
    Object.keys(plugin.rules ?? {})
      .filter(
        (name) => isSupported(name, languageCode) && isSupported(name, language)
      )
      .flatMap((name) => {
        const entry = readCodeEntry(`${prefix}${name}`)
        if (entry === undefined) {
          return []
        }
        return [[`${prefix}${name}`, entry]]
      })
  )
}
