import { decisionConventionReasonStrictest } from "../strictest/const.js";
import { decisionConventionReasonStyle } from "../style/const.js";
export const decisionConventionReasonMixed = {
    decided: '2026-11-29',
    reason: `${decisionConventionReasonStyle.reason}; ` +
        `the rest is ${decisionConventionReasonStrictest.reason}`,
};
