import { fileMarkdown } from "../../../../(file)/markdown/const.js";
export const pluginMarkdownPrettierOverride = {
    files: [...fileMarkdown],
    options: { proseWrap: 'preserve' },
};
