import { formatCompetenciaLabel } from "@/lib/format/dates"
import type { FreightsPerTruckMonth } from "@/types"

const AVERAGE = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 })

/** Média com uma casa: 7.25 → "7,3". Sem caminhão rodando → "—". */
export function formatFreightAverage(value: number | null | undefined): string {
  return value == null ? "—" : AVERAGE.format(value)
}

/** "dez/26" */
export function shortMonthLabel(mes: number, ano: number): string {
  return `${formatCompetenciaLabel(mes, ano).slice(0, 3)}/${String(ano).slice(-2)}`
}

/** Altura da coluna em %, relativa ao maior mês. */
export function monthColumnHeight(month: FreightsPerTruckMonth, months: FreightsPerTruckMonth[]): number {
  const max = Math.max(0, ...months.map((m) => m.media_por_caminhao ?? 0))
  return max > 0 ? ((month.media_por_caminhao ?? 0) / max) * 100 : 0
}

/** Frase da média de referência; null quando ainda não há mês fechado com frete. */
export function closedMonthsSummary(average: number | null, months: number): string | null {
  if (average == null || months < 1) return null
  const period = months === 1 ? "em 1 mês fechado" : `em ${months} meses fechados`
  return `Média de ${formatFreightAverage(average)} fretes por caminhão ao mês ${period}.`
}
