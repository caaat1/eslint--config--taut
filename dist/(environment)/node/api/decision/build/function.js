import { fileCode } from "../../../../../(file)/code/const.js";
import { environmentNodeApi } from "../../const.js";
export function buildEnvironmentNodeApiDecision({ line, }) {
    return Object.entries(environmentNodeApi)
        .filter(([, { since }]) => since === undefined || line < since)
        .map(([rule, { name }]) => ({
        decided: '2026-11-23',
        entry: 'off',
        files: [...fileCode],
        kind: 'relaxation',
        lesson: 'a rule that asks for the newest API assumes the newest runtime; ' +
            'the oldest runtime a project promises decides',
        reason: `Node ${String(line)}, the oldest line the project’s engines ` +
            `allow, lacks \`${name}\``,
        rule,
    }));
}
