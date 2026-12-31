export function hasProjectFinding({ check, outgrown }) {
    const { stale, undecided, unowned } = check;
    return [outgrown, stale, undecided, unowned].some((list) => list.length > 0);
}
