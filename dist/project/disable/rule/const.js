import { isObject } from "../../../object/is/function.js";
import { parseProjectDisable } from "../parse/function.js";
export const projectDisableRule = {
    create: (context) => ({
        Program: () => {
            for (const comment of context.sourceCode.getAllComments()) {
                const parsed = parseProjectDisable(comment.value);
                if (parsed !== undefined && isObject(comment.loc)) {
                    context.report({
                        loc: comment.loc,
                        message: JSON.stringify(parsed),
                    });
                }
            }
        },
    }),
    meta: { schema: [], type: 'suggestion' },
};
