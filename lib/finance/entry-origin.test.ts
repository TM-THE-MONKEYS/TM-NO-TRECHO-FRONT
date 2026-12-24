import { describe, expect, it } from "vitest"
import { financeEntryOriginLabel, resolveFinanceEntryOrigin } from "./entry-origin"

const label = (entry: Parameters<typeof resolveFinanceEntryOrigin>[0]) =>
  financeEntryOriginLabel(resolveFinanceEntryOrigin(entry))

describe("origem do lançamento", () => {
  it.each([
    ["freight_revenue:1", "Frete"],
    ["freight_revenue:1:ajuste:1", "Frete"],
    ["fuel_refill:1", "Combustível"],
    ["toll_charge:1", "Pedágio"],
    ["commission:1", "Comissão"],
    ["fixed_expense:1:2026-12", "Fixo"],
    ["freight_cost:1", "Viagem"],
  ])("lê %s como %s", (source_key, expected) => {
    expect(label({ source_key, observacoes: null })).toBe(expected)
  })

  it("lê a chave antiga, gravada em observacoes", () => {
    expect(label({ observacoes: "fuel_refill:1" })).toBe("Combustível")
  })

  it("mostra Manual quando não há chave", () => {
    expect(label({ source_key: null, observacoes: "Pago no Pix" })).toBe("Manual")
    expect(label({})).toBe("Manual")
  })
})
