import type { ProjectCheck } from '../../type.ts'

export function hasProjectFinding({ check, outgrown }: ProjectCheck): boolean {
  const { stale, undecided, unowned } = check
  return [outgrown, stale, undecided, unowned].some((list) => list.length > 0)
}
