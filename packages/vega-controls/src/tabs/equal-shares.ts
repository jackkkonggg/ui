/**
 * How a row's width is shared among names that each keep their own whole: equally, but never less than a name needs.
 * Names that need more take it, and the rest share what is left. Past the row's width, each has just what it needs and
 * the row scrolls. A browser's flex layout does the same.
 */
export function equalShares(
  total: number,
  needs: readonly number[]
): readonly number[] {
  const own = new Set<number>()
  for (;;) {
    const taken = [...own].reduce((sum, index) => sum + (needs[index] ?? 0), 0)
    const share = (total - taken) / Math.max(1, needs.length - own.size)
    const more = needs.flatMap((need, index) =>
      need > share && !own.has(index) ? [index] : []
    )
    if (more.length === 0)
      return needs.map((need, index) => (own.has(index) ? need : share))
    for (const index of more) own.add(index)
  }
}
