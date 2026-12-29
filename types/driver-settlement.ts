import type { DriverStatus, FinanceEntryStatus } from "@/types"

export type AdvanceStatus = "aberto" | "descontado" | "cancelado"
export type SettlementStatus = "fechado" | "desfeito"
export type FormaPagamento = "pix" | "dinheiro" | "transferencia" | "outro"

export interface DriverAdvance {
  id: string
  driver_id: string
  valor: number
  data: string
  descricao: string | null
  forma_pagamento: FormaPagamento | null
  status: AdvanceStatus
  settlement_id: string | null
  /** Saldo devedor gerado por um fechamento (adiantamentos > comissões). */
  origin_settlement_id: string | null
  created_at: string
}

export interface SettlementCommission {
  id: string
  freight_id: string | null
  freight_code: string | null
  rota: string | null
  valor_frete: number | null
  valor: number
  status: FinanceEntryStatus
  data_vencimento: string | null
  data_pagamento: string | null
  driver_settlement_id: string | null
}

export interface DriverSettlement {
  id: string
  driver_id: string
  competencia_mes: number
  competencia_ano: number
  total_comissoes: number
  total_adiantamentos: number
  valor_pago: number
  saldo_devedor: number
  data_pagamento: string
  status: SettlementStatus
  observacoes: string | null
  created_at: string
}

export interface SettlementTotals {
  comissoes_a_pagar: number
  comissoes_pagas: number
  adiantamentos_abertos: number
  /** Comissões a pagar − adiantamentos em aberto (negativo = motorista deve). */
  liquido: number
}

export interface SettlementOverviewRow {
  driver_id: string
  driver_nome: string
  /** Ausente em back antigo. Inativo só vem com valor no mês ou em aberto. */
  driver_status?: DriverStatus
  commission_pct: number | null
  qtd_comissoes_a_pagar: number
  totals: SettlementTotals
  ultimo_fechamento: DriverSettlement | null
}

export interface SettlementOverview {
  competencia_mes: number
  competencia_ano: number
  rows: SettlementOverviewRow[]
  totals: SettlementTotals
}

export interface SettlementDetail {
  competencia_mes: number
  competencia_ano: number
  driver_id: string
  driver_nome: string
  commission_pct: number | null
  comissoes: SettlementCommission[]
  adiantamentos_abertos: DriverAdvance[]
  adiantamentos_recentes: DriverAdvance[]
  fechamentos: DriverSettlement[]
  totals: SettlementTotals
}

export interface CreateAdvanceInput {
  driver_id: string
  valor: number
  data?: string
  descricao?: string
  forma_pagamento?: FormaPagamento
}

export interface CloseSettlementInput {
  driver_id: string
  competencia_mes: number
  competencia_ano: number
  data_pagamento?: string
  observacoes?: string
  liquido_esperado: number
}

/** Recibo de um fechamento. O CPF já vem mascarado; para o motorista, `comissoes` vem vazio. */
export interface SettlementReceipt {
  settlement: DriverSettlement
  empresa_nome: string
  empresa_documento: string | null
  driver_nome: string
  driver_cpf_mascarado: string
  fechado_por: string | null
  /** false para o motorista: só os totais, sem comissão por frete. */
  detalhado: boolean
  comissoes: {
    freight_code: string | null
    rota: string | null
    data_vencimento: string | null
    valor: number
  }[]
  adiantamentos: {
    data: string
    descricao: string | null
    forma_pagamento: FormaPagamento | null
    valor: number
  }[]
}

export interface MySettlement {
  id: string
  competencia_mes: number
  competencia_ano: number
  total_comissoes: number
  total_adiantamentos: number
  valor_pago: number
  saldo_devedor: number
  data_pagamento: string
}

/** "Meus pagamentos": visão do motorista, só totais. */
export interface MyPayments {
  driver_nome: string
  mes_atual: {
    competencia_mes: number
    competencia_ano: number
    comissoes_a_receber: number
    adiantamentos_abertos: number
    liquido_previsto: number
  }
  adiantamentos_abertos: { data: string; descricao: string | null; valor: number }[]
  fechamentos: MySettlement[]
}
