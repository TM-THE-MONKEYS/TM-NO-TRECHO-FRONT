import { describe, expect, it } from "vitest"
import {
  closedMonthsSummary,
  formatFreightAverage,
  monthColumnHeight,
  shortMonthLabel,
} from "./monthly-closing"

const month = (media: number | null) => ({
  mes: 11,
  ano: 2026,
  em_andamento: false,
  fretes: 0,
  fretes_sem_caminhao: 0,
  caminhoes: 0,
  media_por_caminhao: media,
})

describe("fechamento mensal", () => {
  it("formata a média com uma casa e vírgula", () => {
    expect(formatFreightAverage(7.25)).toBe("7,3")
    expect(formatFreightAverage(4)).toBe("4")
    expect(formatFreightAverage(null)).toBe("—")
  })

  it("abrevia o mês", () => {
    expect(shortMonthLabel(12, 2026)).toBe("dez/26")
    expect(shortMonthLabel(3, 2026)).toBe("mar/26")
  })

  it("altura relativa ao maior mês, sem dividir por zero", () => {
    const months = [month(2), month(8), month(null)]
    expect(months.map((m) => monthColumnHeight(m, months))).toEqual([25, 100, 0])
    expect(monthColumnHeight(month(null), [month(null)])).toBe(0)
  })

  it("resume os meses fechados", () => {
    expect(closedMonthsSummary(2.5, 2)).toBe(
      "Média de 2,5 fretes por caminhão ao mês em 2 meses fechados.",
    )
    expect(closedMonthsSummary(2.5, 1)).toContain("em 1 mês fechado.")
    expect(closedMonthsSummary(null, 0)).toBeNull()
  })
})
