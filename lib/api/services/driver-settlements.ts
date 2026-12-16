import { apiRequest } from "@/lib/api/client"
import { shouldUseMocks } from "@/lib/api/config"
import { invalidateFinanceCaches } from "@/lib/api/services/finance"
import type {
  CloseSettlementInput,
  CreateAdvanceInput,
  DriverAdvance,
  DriverSettlement,
  MyPayments,
  SettlementDetail,
  SettlementOverview,
  SettlementReceipt,
} from "@/types/driver-settlement"

type Competencia = { mes: number; ano: number }

function competenciaQs(c: Competencia): string {
  return new URLSearchParams({
    competencia_mes: String(c.mes),
    competencia_ano: String(c.ano),
  }).toString()
}

export const settlementKeys = {
  overview: (c: Competencia) => ["driver-settlements-overview", c.mes, c.ano] as const,
  detail: (driverId: string, c: Competencia) =>
    ["driver-settlements-detail", driverId, c.mes, c.ano] as const,
  receipt: (settlementId: string) => ["driver-settlements-receipt", settlementId] as const,
  mine: () => ["driver-settlements-me"] as const,
}

/** Recarrega o fechamento e tudo do financeiro que olha comissões (inclui as chaves acima). */
export function invalidateSettlementCaches(): void {
  invalidateFinanceCaches()
}

export async function getSettlementOverview(c: Competencia): Promise<SettlementOverview> {
  if (shouldUseMocks()) return (await import("@/lib/mocks/driver-settlements")).mockOverview(c)
  return apiRequest(`/driver-settlements/overview?${competenciaQs(c)}`, { auth: true })
}

export async function getSettlementDetail(
  driverId: string,
  c: Competencia,
): Promise<SettlementDetail> {
  if (shouldUseMocks()) {
    return (await import("@/lib/mocks/driver-settlements")).mockDetail(driverId, c)
  }
  return apiRequest(
    `/driver-settlements/drivers/${encodeURIComponent(driverId)}?${competenciaQs(c)}`,
    { auth: true },
  )
}

export async function createDriverAdvance(input: CreateAdvanceInput): Promise<DriverAdvance> {
  if (shouldUseMocks()) return (await import("@/lib/mocks/driver-settlements")).mockCreateAdvance(input)
  return apiRequest("/driver-settlements/advances", { method: "POST", body: input, auth: true })
}

export async function cancelDriverAdvance(advanceId: string): Promise<DriverAdvance> {
  if (shouldUseMocks()) return (await import("@/lib/mocks/driver-settlements")).mockCancelAdvance(advanceId)
  return apiRequest(`/driver-settlements/advances/${encodeURIComponent(advanceId)}/cancel`, {
    method: "POST",
    auth: true,
  })
}

export async function closeDriverSettlement(input: CloseSettlementInput): Promise<DriverSettlement> {
  if (shouldUseMocks()) return (await import("@/lib/mocks/driver-settlements")).mockClose(input)
  return apiRequest("/driver-settlements", { method: "POST", body: input, auth: true })
}

export async function undoDriverSettlement(settlementId: string): Promise<DriverSettlement> {
  if (shouldUseMocks()) return (await import("@/lib/mocks/driver-settlements")).mockUndo(settlementId)
  return apiRequest(`/driver-settlements/${encodeURIComponent(settlementId)}/undo`, {
    method: "POST",
    auth: true,
  })
}

export async function getSettlementReceipt(settlementId: string): Promise<SettlementReceipt> {
  if (shouldUseMocks()) {
    return (await import("@/lib/mocks/driver-settlements")).mockReceipt(settlementId)
  }
  return apiRequest(`/driver-settlements/${encodeURIComponent(settlementId)}/receipt`, {
    auth: true,
  })
}

/** Motorista logado: totais do mês, adiantamentos em aberto e fechamentos. */
export async function getMyPayments(): Promise<MyPayments> {
  if (shouldUseMocks()) return (await import("@/lib/mocks/driver-settlements")).mockMyPayments()
  return apiRequest("/driver-settlements/me", { auth: true })
}
