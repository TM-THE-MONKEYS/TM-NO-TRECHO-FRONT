import { currentCompetencia, shiftCompetencia } from "@/lib/format/dates"
import type { MonthlySummary } from "@/types/monthly-summary"

/** Exemplo fixo, com números inventados. */
export function mockMonthlySummary(c: { mes: number; ano: number }): MonthlySummary {
  const now = currentCompetencia()
  return {
    atual: { ...c, receitas: 48200, despesas: 37900, resultado: 10300, fretes: 12 },
    anterior: {
      ...shiftCompetencia(c.mes, c.ano, -1),
      receitas: 46100,
      despesas: 33400,
      resultado: 12700,
      fretes: 11,
    },
    em_andamento: c.ano * 12 + c.mes >= now.ano * 12 + now.mes,
    sugestoes: [
      {
        tipo: "despesa_subiu",
        titulo: "Combustível subiu 24%",
        detalhe:
          "Foram R$ 18.600,00 no mês; a média dos três meses anteriores era R$ 15.000,00. Veja no Financeiro o que puxou o aumento.",
        valor: 3600,
        freight_id: null,
        truck_id: null,
      },
    ],
    por_caminhao: [],
    piores_fretes: [],
    melhores_fretes: [],
    manutencao: { registrada: 0, no_financeiro: 0 },
    dados_faltantes: { fretes_sem_custo: 0, fretes_sem_km: 0, fretes_sem_caminhao: 0 },
  }
}
