import { apiRequest } from "@/lib/api/client"
import { shouldUseMocks } from "@/lib/api/config"
import type { MonthlySummary } from "@/types/monthly-summary"

type Competencia = { mes: number; ano: number }

export const MONTHLY_SUMMARY_KEY = "monthly-summary"

export async function getMonthlySummary(c: Competencia): Promise<MonthlySummary> {
  if (shouldUseMocks()) {
    return (await import("@/lib/mocks/monthly-summary")).mockMonthlySummary(c)
  }
  const qs = new URLSearchParams({
    competencia_mes: String(c.mes),
    competencia_ano: String(c.ano),
  })
  return apiRequest(`/finance/monthly-summary?${qs}`, { auth: true })
}
