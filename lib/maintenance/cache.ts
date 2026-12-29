import { mutate } from "swr"
import { keyHasHead } from "@/lib/swr/key-head"
import { revalidateFleetAndFreightCaches } from "@/lib/freight/sync-fleet-status"

export function revalidateMaintenanceCaches(): void {
  void mutate(keyHasHead("maintenance-list"))
  void mutate("maintenance-alerts")
  void mutate("reports-kpis")
  revalidateFleetAndFreightCaches()
}
