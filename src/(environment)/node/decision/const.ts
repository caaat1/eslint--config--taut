import { fileCode } from '../../../(file)/code/const.ts'
import type { Decision } from '../../../decision/type.ts'

export const environmentNodeDecision: readonly Decision[] = [
  {
    decided: '2026-11-23',
    entry: 'off',
    files: [...fileCode],
    kind: 'relaxation',
    lesson:
      'an environment rule is decided where the environment is: the same ' +
      'import is a bug in a browser and the only way in Node',
    reason:
      'Node’s own modules are the platform a Node project runs on; a file, ' +
      'a path or a socket has no other way in, and the rule keeps them out ' +
      'of code bound for a browser',
    rule: 'import-x/no-nodejs-modules',
  },
  {
    decided: '2026-11-24',
    entry: 'off',
    files: [...fileCode],
    kind: 'relaxation',
    lesson:
      'a bundler’s rule belongs where the bundler runs; Node loads each ' +
      'module by its path, with no chunk to name',
    reason:
      'the leading comment names a webpack chunk, and Node splits no ' +
      'chunks',
    rule: 'import-x/dynamic-import-chunkname',
  },
]
