var __rewriteRelativeImportExtension = (this && this.__rewriteRelativeImportExtension) || function (path, preserveJsx) {
    if (typeof path === "string" && /^\.\.?\//.test(path)) {
        return path.replace(/\.(tsx)$|((?:\.d)?)((?:\.[^./]+?)?)\.([cm]?)ts$/i, function (m, tsx, d, ext, cm) {
            return tsx ? preserveJsx ? ".jsx" : ".js" : d && (!ext || !cm) ? m : (d + ext + "." + cm.toLowerCase() + "js");
        });
    }
    return path;
};
import { pathToFileURL } from 'node:url';
import { projectExport } from "../export/const.js";
function isProject(value) {
    return (typeof value === 'object' &&
        value !== null &&
        'config' in value &&
        Array.isArray(value.config) &&
        'decision' in value &&
        Array.isArray(value.decision) &&
        'layer' in value &&
        Array.isArray(value.layer));
}
function readExport(loaded) {
    if (typeof loaded !== 'object' ||
        loaded === null ||
        !(projectExport in loaded)) {
        return undefined;
    }
    if (isProject(loaded[projectExport])) {
        return loaded[projectExport];
    }
    return undefined;
}
export async function readProject(configFile) {
    const loaded = await import(__rewriteRelativeImportExtension(pathToFileURL(configFile).href));
    const found = readExport(loaded);
    if (found === undefined) {
        throw new Error(`${configFile} exports no \`${projectExport}\` built by buildProject`);
    }
    return found;
}
