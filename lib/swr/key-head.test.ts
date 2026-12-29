import { expect, it } from "vitest"
import { keyHasHead } from "./key-head"

it("encontra a chave pelo nome, com ou sem filtros", () => {
  const match = keyHasHead("fuel-refills-all", "maintenance-list")
  expect(match(["fuel-refills-all", 12, 2026, "all"])).toBe(true)
  expect(match("maintenance-list")).toBe(true)
  expect(match(["fuel-refills", 12])).toBe(false)
  expect(match([12, "fuel-refills-all"])).toBe(false)
  expect(match(undefined)).toBe(false)
})
