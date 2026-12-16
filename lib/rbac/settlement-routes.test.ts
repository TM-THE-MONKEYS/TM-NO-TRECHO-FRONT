import { describe, expect, it } from "vitest"
import { canAccessRoute } from "./permissions"

describe("rotas do recibo e de Meus pagamentos", () => {
  it("motorista abre Meus pagamentos e o próprio recibo, não o do financeiro", () => {
    expect(canAccessRoute("/dashboard/conta/pagamentos", "motorista")).toBe(true)
    expect(canAccessRoute("/dashboard/conta/pagamentos/recibo/abc", "motorista")).toBe(true)
    expect(canAccessRoute("/dashboard/financeiro/fechamento/recibo/abc", "motorista")).toBe(false)
  })

  it("financeiro abre o recibo pelo fechamento", () => {
    expect(canAccessRoute("/dashboard/financeiro/fechamento/recibo/abc", "financeiro")).toBe(true)
    expect(canAccessRoute("/dashboard/financeiro/fechamento/recibo/abc", "operador")).toBe(false)
  })
})
