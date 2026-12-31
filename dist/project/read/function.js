var __rewriteRelativeImportExtension = (this && this.__rewriteRelativeImportExtension) || function (path, preserveJsx) {
    if (typeof path === "string" && /^\.\.?\//.test(path)) {
        return path.replace(/\.(tsx)$|((?:\.d)?)((?:\.[^./]+?)?)\.([cm]?)ts$/i, function (m, tsx, d, ext, cm) {
            return tsx ? preserveJsx ? ".jsx" : ".js" : d && (!ext || !cm) ? m : (d + ext + "." + cm.toLowerCase() + "js");
        });
    }
    return path;
};
import { pathToFileURL } from 'node:url';
import { isObject } from "../../object/is/function.js";
import { projectExport } from "../export/const.js";
function isProject(value) {
    return (isObject(value) &&
        'config' in value &&
        Array.isArray(value.config) &&
        'decision' in value &&
        Array.isArray(value.decision) &&
        'layer' in value &&
        Array.isArray(value.layer));
}
function isConfig(value) {
    return isObject(value);
}
async function readConfig(loaded) {
    if (!isObject(loaded)) {
        return [];
    }
    const found = await Reflect.get(loaded, 'default');
    return [found].flat(Infinity).filter((each) => isConfig(each));
}
function readExport(loaded) {
    if (!isObject(loaded)) {
        return undefined;
    }
    const found = Reflect.get(loaded, projectExport);
    if (isProject(found)) {
        return found;
    }
    return undefined;
}
export async function readProject(configFile) {
    const loaded = await import(__rewriteRelativeImportExtension(pathToFileURL(configFile).href));
    const found = readExport(loaded);
    if (found === undefined) {
        throw new Error(`${configFile} exports no \`${projectExport}\` built by buildProject`);
    }
    return { config: await readConfig(loaded), project: found };
}
