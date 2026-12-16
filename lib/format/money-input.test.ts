import { describe, expect, it } from "vitest"
import { parseMoneyInput, todayLocalISO } from "@/lib/format/money-input"

describe("parseMoneyInput", () => {
  it.each([
    ["300", 300],
    ["300,5", 300.5],
    ["1.250,50", 1250.5],
    ["1250.50", 1250.5],
    ["1,250.50", 1250.5],
    ["1.250", 1250],
    ["1.250.000", 1250000],
    ["R$ 2.000,00", 2000],
    [" 45,99 ", 45.99],
    ["0,005", 0.01],
  ])("%s → %s", (raw, expected) => {
    expect(parseMoneyInput(raw)).toBe(expected)
  })

  it.each(["", "abc", "-10", "1,2,3", "10a", null, undefined])("rejeita %s", (raw) => {
    expect(parseMoneyInput(raw as string)).toBeNull()
  })
})

describe("todayLocalISO", () => {
  it("usa o dia local, não o UTC", () => {
    // 15/12 às 22h locais continua sendo 15/12.
    expect(todayLocalISO(new Date(2026, 11, 15, 22, 30))).toBe("2026-12-15")
    expect(todayLocalISO(new Date(2026, 0, 5, 0, 1))).toBe("2026-01-05")
  })
})
