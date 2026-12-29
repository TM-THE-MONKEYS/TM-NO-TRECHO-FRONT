import { mutate } from "swr"
import { invalidateFinanceCaches } from "@/lib/api/services/finance"
import { FREIGHT_TOTAL_HEADS, keyHasHead } from "@/lib/swr/key-head"

const isFreightTotal = keyHasHead(...FREIGHT_TOTAL_HEADS, "fuel-freights")

/**
 * Invalida caches de frota/frete/financeiro após mutação.
 * Status do caminhão (disponivel ↔ em_viagem) é sincronizado no backend
 * em FreightService — o front não faz mais PATCH de truck após frete.
 */
export function revalidateFleetAndFreightCaches(): void {
  void mutate((key) => {
    // Monitoramento (`hooks/use-fleet-monitor`): monitor-trucks, monitor-freights...
    if (typeof key === "string" && key.startsWith("monitor-")) return true
    if (isFreightTotal(key)) return true
    if (
      key === "op-freights" ||
      key === "op-trucks" ||
      key === "reports-fuel-refills" ||
      key === "reports-recent-freights" ||
      key === "reports-kpis" ||
      key === "cash-flow"
    ) {
      return true
    }
    if (Array.isArray(key) && key[0] === "finance-entries") return true
    // Início (`hooks/use-home-*`): ["home-driver-freights", id], ["home-finance-due-open", ...]
    if (Array.isArray(key) && typeof key[0] === "string" && key[0].startsWith("home-")) return true
    if (Array.isArray(key)) {
      const head = key[0]
      if (
        head === "trucks" ||
        head === "freights-per-truck" ||
        head === "truck" ||
        head === "freight" ||
        head === "freight-expenses" ||
        head === "report-freight" ||
        head === "report-freight-costs" ||
        head === "report-freight-finance"
      ) {
        return true
      }
    }
    return false
  })
  invalidateFinanceCaches()
}
