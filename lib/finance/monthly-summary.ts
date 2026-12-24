/** Textos e links do resumo do mês. Puro. */
import { formatBRL } from "@/lib/format/currency"
import type { MonthlySummary, SummarySuggestion } from "@/types/monthly-summary"

type Competencia = { mes: number; ano: number }

export function competenciaParam({ mes, ano }: Competencia): string {
  return `${ano}-${String(mes).padStart(2, "0")}`
}

/** "+4%", "-14%" ou nulo quando não há base de comparação. */
export function percentChange(current: number, previous: number): string | null {
  if (previous <= 0) return null
  const pct = Math.round((current / previous - 1) * 100)
  return `${pct > 0 ? "+" : ""}${pct}%`
}

/** Para onde a sugestão leva; nulo quando nenhuma tela mostra o assunto inteiro. */
export function suggestionLink(
  s: SummarySuggestion,
  competencia: Competencia,
): { href: string; label: string } | null {
  if (s.freight_id) return { href: `/dashboard/fretes/${s.freight_id}`, label: "Ver frete" }
  if (s.truck_id) return { href: `/dashboard/frota/${s.truck_id}`, label: "Ver caminhão" }
  if (s.tipo === "caminhao_parado") return { href: "/dashboard/frota", label: "Ver frota" }
  if (s.tipo === "despesa_subiu") {
    return {
      href: `/dashboard/financeiro?competencia=${competenciaParam(competencia)}`,
      label: "Ver despesas",
    }
  }
  return null
}

function count(n: number, one: string, many: string): string {
  return n === 1 ? `1 ${one}` : `${n} ${many}`
}

/** Avisos sobre o que pode distorcer os números deste mês. */
export function summaryNotes(data: MonthlySummary): string[] {
  const { manutencao, dados_faltantes: gaps } = data
  const notes: string[] = []
  if (manutencao.registrada > 0) {
    notes.push(
      `A tela de Manutenção tem ${formatBRL(manutencao.registrada)} concluídos no mês, e o Financeiro tem ${formatBRL(manutencao.no_financeiro)} na categoria Manutenção. Só o que está no Financeiro entra no resultado; confira se falta lançar.`,
    )
  }
  if (gaps.fretes_sem_custo > 0) {
    notes.push(
      `${count(gaps.fretes_sem_custo, "frete entregue não tem", "fretes entregues não têm")} nenhum custo registrado e por isso ${gaps.fretes_sem_custo === 1 ? "ficou" : "ficaram"} fora da lista de melhores e piores.`,
    )
  }
  if (gaps.fretes_sem_km > 0) {
    notes.push(
      `${count(gaps.fretes_sem_km, "frete entregue está", "fretes entregues estão")} sem km inicial ou final, então o km do caminhão não aparece.`,
    )
  }
  if (gaps.fretes_sem_caminhao > 0) {
    notes.push(
      `${count(gaps.fretes_sem_caminhao, "frete está", "fretes estão")} sem caminhão e não ${gaps.fretes_sem_caminhao === 1 ? "entra" : "entram"} no resultado por caminhão.`,
    )
  }
  return notes
}
