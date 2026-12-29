/** Fechamento de motoristas em modo mock (dev sem API). Espelha as regras do back. */
import { ApiError } from "@/lib/api/errors"
import { DRIVER_COMMISSION_CATEGORY } from "@/lib/freight/driver-commission"
import { entryInCompetencia } from "@/lib/format/dates"
import { todayLocalISO } from "@/lib/format/money-input"
import { mockFinanceEntries } from "@/lib/mocks/finance-sync"
import { generateId, mockStore } from "@/lib/mocks/store"
import type { FinanceEntry } from "@/types"
import type {
  CloseSettlementInput,
  CreateAdvanceInput,
  DriverAdvance,
  DriverSettlement,
  MyPayments,
  SettlementDetail,
  SettlementOverview,
  SettlementReceipt,
  SettlementTotals,
} from "@/types/driver-settlement"

type Competencia = { mes: number; ano: number }

const advances: DriverAdvance[] = []
const settlements: DriverSettlement[] = []
const settledBy = new Map<string, string>() // entry id → settlement id

const round = (n: number) => Math.round(n * 100) / 100
const unpaid = (e: FinanceEntry) => e.status === "pendente" || e.status === "vencido"

function commissionsOf(driverId: string, c: Competencia): FinanceEntry[] {
  const driver = mockStore.drivers.find((d) => d.id === driverId)
  if (!driver) return []
  return mockFinanceEntries.filter(
    (e) =>
      e.tipo === "despesa" &&
      e.categoria === DRIVER_COMMISSION_CATEGORY &&
      e.status !== "cancelado" &&
      e.descricao?.startsWith(`Comissão ${driver.name} · frete `) &&
      entryInCompetencia(e, c),
  )
}

function totals(commissions: FinanceEntry[], open: DriverAdvance[]): SettlementTotals {
  const a_pagar = round(commissions.filter(unpaid).reduce((s, e) => s + e.valor, 0))
  const pagas = round(
    commissions.filter((e) => e.status === "pago").reduce((s, e) => s + e.valor, 0),
  )
  const abertos = round(open.reduce((s, a) => s + a.valor, 0))
  return {
    comissoes_a_pagar: a_pagar,
    comissoes_pagas: pagas,
    adiantamentos_abertos: abertos,
    liquido: round(a_pagar - abertos),
  }
}

const openOf = (driverId: string) =>
  advances.filter((a) => a.driver_id === driverId && a.status === "aberto")

export function mockOverview(c: Competencia): SettlementOverview {
  const rows = mockStore.drivers.map((d) => {
    const commissions = commissionsOf(d.id, c)
    return {
      driver_id: d.id,
      driver_nome: d.name,
      driver_status: d.status,
      commission_pct: d.commission_pct ?? null,
      qtd_comissoes_a_pagar: commissions.filter(unpaid).length,
      totals: totals(commissions, openOf(d.id)),
      ultimo_fechamento:
        settlements.find(
          (s) =>
            s.driver_id === d.id &&
            s.status === "fechado" &&
            s.competencia_mes === c.mes &&
            s.competencia_ano === c.ano,
        ) ?? null,
    }
  }).filter(
    // Mesma regra do back: inativo só aparece com algo no mês ou em aberto.
    (r) =>
      r.driver_status !== "inativo" ||
      r.ultimo_fechamento ||
      r.totals.comissoes_a_pagar ||
      r.totals.comissoes_pagas ||
      r.totals.adiantamentos_abertos,
  )
  const sum = (k: keyof SettlementTotals) => round(rows.reduce((s, r) => s + r.totals[k], 0))
  return {
    competencia_mes: c.mes,
    competencia_ano: c.ano,
    rows,
    totals: {
      comissoes_a_pagar: sum("comissoes_a_pagar"),
      comissoes_pagas: sum("comissoes_pagas"),
      adiantamentos_abertos: sum("adiantamentos_abertos"),
      liquido: sum("liquido"),
    },
  }
}

export function mockDetail(driverId: string, c: Competencia): SettlementDetail {
  const d = mockStore.drivers.find((x) => x.id === driverId)
  if (!d) throw new ApiError(404, "Motorista não encontrado")
  const commissions = commissionsOf(driverId, c)
  return {
    competencia_mes: c.mes,
    competencia_ano: c.ano,
    driver_id: d.id,
    driver_nome: d.name,
    commission_pct: d.commission_pct ?? null,
    comissoes: commissions.map((e) => {
      const f = mockStore.freights.find((x) => x.id === e.freight_id)
      return {
        id: e.id,
        freight_id: e.freight_id ?? null,
        freight_code: f?.code ?? null,
        rota: f ? `${f.origin_city} → ${f.destination_city}` : null,
        valor_frete: f?.value_brl ?? null,
        valor: e.valor,
        status: e.status,
        data_vencimento: e.data_vencimento ?? null,
        data_pagamento: e.data_pagamento ?? null,
        driver_settlement_id: settledBy.get(e.id) ?? null,
      }
    }),
    adiantamentos_abertos: openOf(driverId),
    adiantamentos_recentes: advances.filter((a) => a.driver_id === driverId).slice(0, 30),
    fechamentos: settlements.filter((s) => s.driver_id === driverId),
    totals: totals(commissions, openOf(driverId)),
  }
}

export function mockCreateAdvance(input: CreateAdvanceInput): DriverAdvance {
  const adv: DriverAdvance = {
    id: generateId("adv"),
    driver_id: input.driver_id,
    valor: round(input.valor),
    data: input.data ?? todayLocalISO(),
    descricao: input.descricao ?? null,
    forma_pagamento: input.forma_pagamento ?? null,
    status: "aberto",
    settlement_id: null,
    origin_settlement_id: null,
    created_at: new Date().toISOString(),
  }
  advances.unshift(adv)
  return adv
}

export function mockCancelAdvance(id: string): DriverAdvance {
  const adv = advances.find((a) => a.id === id)
  if (!adv) throw new ApiError(404, "Adiantamento não encontrado")
  if (adv.status !== "aberto" || adv.origin_settlement_id) {
    throw new ApiError(409, "Só dá para cancelar adiantamento em aberto.")
  }
  adv.status = "cancelado"
  return adv
}

export function mockClose(input: CloseSettlementInput): DriverSettlement {
  const c = { mes: input.competencia_mes, ano: input.competencia_ano }
  const commissions = commissionsOf(input.driver_id, c).filter(unpaid)
  const open = openOf(input.driver_id)
  if (!commissions.length && !open.length) throw new ApiError(409, "Nada a fechar.")
  const t = totals(commissions, open)
  if (round(input.liquido_esperado) !== t.liquido) {
    throw new ApiError(409, "Os valores mudaram desde que a tela foi aberta.")
  }
  const data = input.data_pagamento ?? todayLocalISO()
  const s: DriverSettlement = {
    id: generateId("fech"),
    driver_id: input.driver_id,
    competencia_mes: c.mes,
    competencia_ano: c.ano,
    total_comissoes: t.comissoes_a_pagar,
    total_adiantamentos: t.adiantamentos_abertos,
    valor_pago: Math.max(t.liquido, 0),
    saldo_devedor: Math.max(-t.liquido, 0),
    data_pagamento: data,
    status: "fechado",
    observacoes: input.observacoes ?? null,
    created_at: new Date().toISOString(),
  }
  settlements.unshift(s)
  for (const e of commissions) {
    e.status = "pago"
    e.data_pagamento = data
    settledBy.set(e.id, s.id)
  }
  for (const a of open) {
    a.status = "descontado"
    a.settlement_id = s.id
  }
  if (s.saldo_devedor > 0) {
    const carry = mockCreateAdvance({
      driver_id: input.driver_id,
      valor: s.saldo_devedor,
      data,
      descricao: `Saldo devedor do fechamento ${String(c.mes).padStart(2, "0")}/${c.ano}`,
    })
    carry.origin_settlement_id = s.id
  }
  return s
}

export function mockUndo(id: string): DriverSettlement {
  const s = settlements.find((x) => x.id === id)
  if (!s) throw new ApiError(404, "Fechamento não encontrado")
  if (s.status !== "fechado") throw new ApiError(409, "Este fechamento já foi desfeito.")
  const carry = advances.find((a) => a.origin_settlement_id === id)
  if (carry?.status === "descontado") {
    throw new ApiError(409, "O saldo devedor já foi descontado em outro fechamento.")
  }
  for (const [entryId, sid] of settledBy) {
    if (sid !== id) continue
    const e = mockFinanceEntries.find((x) => x.id === entryId)
    if (e) {
      e.status = "pendente"
      e.data_pagamento = undefined
    }
    settledBy.delete(entryId)
  }
  for (const a of advances) {
    if (a.settlement_id === id) {
      a.status = "aberto"
      a.settlement_id = null
    }
  }
  if (carry) carry.status = "cancelado"
  s.status = "desfeito"
  return s
}

function maskCpf(cpf: string | undefined): string {
  const d = (cpf ?? "").replace(/\D/g, "")
  return d.length === 11 ? `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**` : "***"
}

export function mockReceipt(id: string): SettlementReceipt {
  const s = settlements.find((x) => x.id === id)
  if (!s) throw new ApiError(404, "Fechamento não encontrado")
  const driver = mockStore.drivers.find((d) => d.id === s.driver_id)
  const comissoes = mockFinanceEntries
    .filter((e) => settledBy.get(e.id) === id)
    .map((e) => ({
      freight_code: e.descricao?.split(" · frete ")[1] ?? null,
      rota: null,
      data_vencimento: e.data_vencimento ?? null,
      valor: e.valor,
    }))
  return {
    settlement: s,
    empresa_nome: "Transportadora Demo",
    empresa_documento: null,
    driver_nome: driver?.name ?? "Motorista",
    driver_cpf_mascarado: maskCpf(driver?.cpf),
    fechado_por: "Financeiro Demo",
    detalhado: true,
    comissoes,
    adiantamentos: advances
      .filter((a) => a.settlement_id === id)
      .map((a) => ({
        data: a.data,
        descricao: a.descricao,
        forma_pagamento: a.forma_pagamento,
        valor: a.valor,
      })),
  }
}

export function mockMyPayments(): MyPayments {
  // Mesmo motorista do usuário demo "motorista@demo.tm".
  const driver = mockStore.drivers.find((d) => d.id === "drv-2") ?? mockStore.drivers[0]
  if (!driver) throw new ApiError(404, "Seu usuário não está vinculado a um motorista")
  const now = new Date()
  const c = { mes: now.getMonth() + 1, ano: now.getFullYear() }
  const t = totals(commissionsOf(driver.id, c), openOf(driver.id))
  return {
    driver_nome: driver.name,
    mes_atual: {
      competencia_mes: c.mes,
      competencia_ano: c.ano,
      comissoes_a_receber: t.comissoes_a_pagar,
      adiantamentos_abertos: t.adiantamentos_abertos,
      liquido_previsto: t.liquido,
    },
    adiantamentos_abertos: openOf(driver.id).map((a) => ({
      data: a.data,
      descricao: a.descricao,
      valor: a.valor,
    })),
    fechamentos: settlements
      .filter((s) => s.driver_id === driver.id && s.status === "fechado")
      .map(({ id, competencia_mes, competencia_ano, total_comissoes, total_adiantamentos, valor_pago, saldo_devedor, data_pagamento }) => ({
        id, competencia_mes, competencia_ano, total_comissoes, total_adiantamentos, valor_pago, saldo_devedor, data_pagamento,
      })),
  }
}
