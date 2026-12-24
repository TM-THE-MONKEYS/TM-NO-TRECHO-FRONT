/** Resumo do mês (GET /finance/monthly-summary). */
export type SuggestionKind =
  | "frete_prejuizo"
  | "consumo"
  | "receita_vencida"
  | "despesa_subiu"
  | "caminhao_parado"

export interface MonthTotals {
  mes: number
  ano: number
  receitas: number
  despesas: number
  resultado: number
  fretes: number
}

export interface SummarySuggestion {
  tipo: SuggestionKind
  titulo: string
  detalhe: string
  valor: number
  freight_id: string | null
  truck_id: string | null
}

export interface TruckMonthResult {
  truck_id: string
  placa: string
  modelo: string
  fretes_entregues: number
  receita: number
  custos: number
  resultado: number
  /** Nulo quando falta o km de algum frete. */
  km_rodado: number | null
  /** Aproximado; nulo com poucos abastecimentos. */
  consumo_km_l: number | null
}

export interface FreightMonthResult {
  freight_id: string
  codigo: string
  cliente: string
  rota: string
  placa: string | null
  receita: number
  custos: number
  resultado: number
}

export interface MonthlySummary {
  atual: MonthTotals
  anterior: MonthTotals
  em_andamento: boolean
  /** No máximo três, da que envolve mais dinheiro para a menor. */
  sugestoes: SummarySuggestion[]
  por_caminhao: TruckMonthResult[]
  piores_fretes: FreightMonthResult[]
  melhores_fretes: FreightMonthResult[]
  manutencao: { registrada: number; no_financeiro: number }
  dados_faltantes: {
    fretes_sem_custo: number
    fretes_sem_km: number
    fretes_sem_caminhao: number
  }
}
