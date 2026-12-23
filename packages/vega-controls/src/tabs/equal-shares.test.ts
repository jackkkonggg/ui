import { expect, test } from "vitest"

import { equalShares } from "./equal-shares"

test("names that fit share the row equally", () => {
  expect(equalShares(300, [80, 70, 50])).toEqual([100, 100, 100])
})

test("a name longer than its share keeps its width and the rest share what is left", () => {
  expect(equalShares(300, [60, 140, 50])).toEqual([80, 140, 80])
})

test("with less room than the names need, each has what it needs", () => {
  expect(equalShares(120, [78, 73, 49])).toEqual([78, 73, 49])
})
