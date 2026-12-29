import { mutate } from "swr"
import { invalidateFinanceCaches } from "@/lib/api/services/finance"
import { FREIGHT_TOTAL_HEADS, keyHasHead } from "@/lib/swr/key-head"

const isFuelOrFreightTotal = keyHasHead(...FREIGHT_TOTAL_HEADS, "fuel-refills-all")

export function revalidateFuelCaches(freightId?: string): void {
  void mutate("reports-fuel-refills")
  invalidateFinanceCaches()

  if (freightId) {
    void mutate(["freight-expenses", freightId])
    void mutate(["report-freight-costs", freightId])
    void mutate(["freight-fuel", freightId])
  }

  void mutate((key) => {
    if (isFuelOrFreightTotal(key)) return true
    if (key === "reports-fuel-refills" || key === "op-trucks") {
      return true
    }
    if (!Array.isArray(key)) return false
    const head = key[0]
    return (
      head === "freight-expenses" ||
      head === "report-freight-costs" ||
      head === "freight-fuel" ||
      head === "truck" ||
      head === "trucks"
    )
  })
}
