import type { EnvironmentNodeApi } from './type.ts'

export const environmentNodeApi: Readonly<Record<string, EnvironmentNodeApi>> =
  {
    'unicorn/prefer-error-is-error': { name: 'Error.isError', since: 24 },
    'unicorn/prefer-get-or-insert-computed': {
      name: 'Map#getOrInsertComputed',
      since: 26,
    },
    'unicorn/prefer-iterator-concat': { name: 'Iterator.concat', since: 26 },
    'unicorn/prefer-iterator-zip': { name: 'Iterator.zip' },
    'unicorn/prefer-promise-try': { name: 'Promise.try', since: 24 },
    'unicorn/prefer-regexp-escape': { name: 'RegExp.escape', since: 24 },
    'unicorn/prefer-temporal': { name: 'Temporal', since: 26 },
    'unicorn/prefer-temporal-conversion': { name: 'Temporal', since: 26 },
    'unicorn/prefer-uint8array-base64': {
      name: 'Uint8Array.fromBase64',
      since: 26,
    },
    'unicorn/prefer-uint8array-hex': { name: 'Uint8Array.fromHex', since: 26 },
  }
