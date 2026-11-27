import { buildEnvironmentNodeLayer } from "../../../(environment)/node/layer/build/function.js";
import { buildPluginImportXLayer, pluginDeMorganLayer, pluginEslintCommentsLayer, pluginJsdocLayer, pluginJsonLayer, pluginMarkdownLayer, pluginNLayer, pluginPerfectionistLayer, pluginPrettierLayer, pluginPromiseLayer, pluginRegexpLayer, pluginSecurityLayer, pluginStylisticLayer, pluginTautLayer, pluginTypescriptEslintLayer, pluginUnicornLayer, } from "../../../(plugin)/index.js";
import { roleTestLayer } from "../../../(role)/test/layer/const.js";
import { coreLayer } from "../../../core/layer/const.js";
export function buildLayerList({ engines, importOrder = 'groups', }) {
    return [
        coreLayer,
        pluginTypescriptEslintLayer,
        pluginUnicornLayer,
        buildPluginImportXLayer({ importOrder }),
        pluginPromiseLayer,
        pluginSecurityLayer,
        pluginRegexpLayer,
        pluginDeMorganLayer,
        pluginJsdocLayer,
        pluginPerfectionistLayer,
        pluginEslintCommentsLayer,
        buildEnvironmentNodeLayer({ engines }),
        pluginNLayer,
        pluginPrettierLayer,
        pluginStylisticLayer,
        pluginJsonLayer,
        pluginMarkdownLayer,
        pluginTautLayer,
        roleTestLayer,
    ];
}
