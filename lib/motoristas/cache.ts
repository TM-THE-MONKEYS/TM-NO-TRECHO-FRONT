import { mutate } from "swr"
import { invalidateSettlementCaches } from "@/lib/api/services/driver-settlements"
import { keyHasHead } from "@/lib/swr/key-head"

const isDriverKey = keyHasHead("drivers", "driver", "op-drivers-catalog", "monitor-drivers")

/** Após cadastrar, editar (inclusive o status) ou excluir motorista: listas, seletores e fechamento. */
export function invalidateDriverCaches(): void {
  void mutate(isDriverKey)
  invalidateSettlementCaches()
}
