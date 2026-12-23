import type { MenuEntry } from "./menu.types"

/** A menu's groups in order, a hairline between each two. */
export function separated(
  groups: readonly (readonly MenuEntry[])[]
): MenuEntry[] {
  return groups.flatMap((group, index) =>
    index > 0
      ? [{ kind: "separator", key: `rule-${index}` } as const, ...group]
      : group
  )
}
