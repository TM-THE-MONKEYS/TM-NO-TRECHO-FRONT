import { describe, expect, it } from "vitest"
import { mockMonthlySummary } from "@/lib/mocks/monthly-summary"
import { competenciaParam, percentChange, suggestionLink, summaryNotes } from "./monthly-summary"

const NOV = { mes: 11, ano: 2026 }
const base = mockMonthlySummary(NOV)

describe("percentChange", () => {
  it("compara com sinal e se cala sem base", () => {
    expect(percentChange(104, 100)).toBe("+4%")
    expect(percentChange(86, 100)).toBe("-14%")
    expect(percentChange(100, 100)).toBe("0%")
    expect(percentChange(100, 0)).toBeNull()
  })
})

describe("suggestionLink", () => {
  const s = { ...base.sugestoes[0], freight_id: null, truck_id: null }
  it("leva ao frete, ao caminhão ou às despesas do mês", () => {
    expect(suggestionLink({ ...s, freight_id: "f1" }, NOV)?.href).toBe("/dashboard/fretes/f1")
    expect(suggestionLink({ ...s, truck_id: "t1" }, NOV)?.href).toBe("/dashboard/frota/t1")
    expect(suggestionLink(s, { mes: 3, ano: 2026 })?.href).toBe(
      "/dashboard/financeiro?competencia=2026-03",
    )
  })
  it("não inventa link para receita vencida, que pode ser de vários meses", () => {
    expect(suggestionLink({ ...s, tipo: "receita_vencida" }, NOV)).toBeNull()
  })
})

describe("summaryNotes", () => {
  it("fica vazio quando não falta nada", () => {
    expect(summaryNotes(base)).toEqual([])
  })
  it("avisa manutenção e dados faltando, no singular e no plural", () => {
    const notes = summaryNotes({
      ...base,
      manutencao: { registrada: 450, no_financeiro: 0 },
      dados_faltantes: { fretes_sem_custo: 1, fretes_sem_km: 2, fretes_sem_caminhao: 1 },
    })
    expect(notes).toHaveLength(4)
    expect(notes[1]).toMatch(/^1 frete entregue não tem .* ficou fora/)
    expect(notes[2]).toMatch(/^2 fretes entregues estão/)
  })
})

it("competenciaParam", () => {
  expect(competenciaParam({ mes: 3, ano: 2026 })).toBe("2026-03")
})
