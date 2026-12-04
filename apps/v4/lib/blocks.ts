"use server"

import { type RegistryItem } from "shadcn/schema"

export async function getAllBlockIds(
  types: RegistryItem["type"][] = ["registry:block", "registry:internal"],
  categories: string[] = []
): Promise<string[]> {
  const blocks = await getAllBlocks(types, categories)

  return blocks.map((block) => block.name)
}

export async function getAllBlocks(
  types: RegistryItem["type"][] = ["registry:block", "registry:internal"],
  categories: string[] = []
) {
  const { Index } = await import("@/registry/__index__")
  return Object.values(Index["ui-sdk-vega"]).filter(
    (block) =>
      types.includes(block.type) &&
      (categories.length === 0 ||
        block.categories?.some((category) => categories.includes(category))) &&
      !block.name.startsWith("chart-")
  )
}
