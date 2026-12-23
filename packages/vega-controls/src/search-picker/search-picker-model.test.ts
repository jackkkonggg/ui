import assert from "node:assert/strict"
import { test } from "vitest"

import { matchingOptions } from "./search-picker-model"

const options = [
  { value: "de", label: "German", description: "Deutsch", meta: "DE" },
  { value: "ja", label: "Japanese", description: "日本語", meta: "JA" },
  { value: "netflix", label: "Netflix" },
]
const found = (query: string) =>
  matchingOptions(options, query).map(({ value }) => value)

test("an option is found by its name, its own name, its code and its value", () => {
  assert.deepEqual(found("german"), ["de"])
  assert.deepEqual(found("DEUT"), ["de"])
  assert.deepEqual(found(" ja "), ["ja"])
  assert.deepEqual(found("flix"), ["netflix"])
  assert.deepEqual(found("klingon"), [])
})

test("nothing typed keeps the whole list", () => {
  assert.equal(matchingOptions(options, "  "), options)
})
