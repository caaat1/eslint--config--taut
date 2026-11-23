import type { Linter } from 'eslint'

import packageJson from './package.json' with { type: 'json' }
import { buildEnvironmentNodeLayer } from './src/(environment)/node/layer/build/function.ts'
import { pluginDeMorganLayer } from './src/(plugin)/deMorgan/layer/const.ts'
import { pluginEslintCommentsLayer } from './src/(plugin)/eslintComments/layer/const.ts'
import { pluginImportXLayer } from './src/(plugin)/importX/layer/const.ts'
import { pluginJsdocLayer } from './src/(plugin)/jsdoc/layer/const.ts'
import { pluginJsonLayer } from './src/(plugin)/json/layer/const.ts'
import { pluginMarkdownLayer } from './src/(plugin)/markdown/layer/const.ts'
import { pluginNLayer } from './src/(plugin)/n/layer/const.ts'
import { pluginPerfectionistLayer } from './src/(plugin)/perfectionist/layer/const.ts'
import { pluginPrettierLayer } from './src/(plugin)/prettier/layer/const.ts'
import { pluginPromiseLayer } from './src/(plugin)/promise/layer/const.ts'
import { pluginRegexpLayer } from './src/(plugin)/regexp/layer/const.ts'
import { pluginSecurityLayer } from './src/(plugin)/security/layer/const.ts'
import { pluginStylisticLayer } from './src/(plugin)/stylistic/layer/const.ts'
import { pluginTypescriptEslintLayer } from './src/(plugin)/typescriptEslint/layer/const.ts'
import { pluginUnicornLayer } from './src/(plugin)/unicorn/layer/const.ts'
import { roleTestLayer } from './src/(role)/test/layer/const.ts'
import { coreLayer } from './src/core/layer/const.ts'
import { buildProject } from './src/project/build/function.ts'
import type { Project } from './src/project/type.ts'

export const taut: Project = buildProject({
  decision: [],
  layer: [
    coreLayer,
    pluginTypescriptEslintLayer,
    pluginUnicornLayer,
    pluginImportXLayer,
    pluginPromiseLayer,
    pluginSecurityLayer,
    pluginRegexpLayer,
    pluginDeMorganLayer,
    pluginJsdocLayer,
    pluginPerfectionistLayer,
    pluginEslintCommentsLayer,
    buildEnvironmentNodeLayer({ engines: packageJson.engines.node }),
    pluginNLayer,
    pluginPrettierLayer,
    pluginStylisticLayer,
    pluginJsonLayer,
    pluginMarkdownLayer,
    roleTestLayer,
  ],
})

const config: Linter.Config[] = [{ ignores: ['dist/'] }, ...taut.config]

export default config
