import { SemVer, minVersion } from 'semver';
import { buildEnvironmentNodeApiDecision } from "../../api/decision/build/function.js";
import { environmentNodeBaseline } from "../../baseline/const.js";
import { environmentNodeDecision } from "../../decision/const.js";
export function buildEnvironmentNodeLayer({ engines, }) {
    const oldest = minVersion(engines);
    if (oldest instanceof SemVer) {
        return {
            baseline: environmentNodeBaseline,
            decision: [
                ...environmentNodeDecision,
                ...buildEnvironmentNodeApiDecision({ line: oldest.major }),
            ],
        };
    }
    throw new Error(`engines ${engines}: no Node version satisfies it`);
}
