import type { FinanceEntry } from "@/types"

/** Origem do lançamento a partir da chave que a API grava nos automáticos. */

export type FinanceEntryOrigin =
  | "manual"
  | "frete"
  | "combustivel"
  | "pedagio"
  | "comissao"
  | "fixo"
  | "custo_frete"

const ORIGIN_LABELS: Record<FinanceEntryOrigin, string> = {
  manual: "Manual",
  frete: "Frete",
  combustivel: "Combustível",
  pedagio: "Pedágio",
  comissao: "Comissão",
  fixo: "Fixo",
  custo_frete: "Viagem",
}

export function resolveFinanceEntryOrigin(
  entry: Pick<FinanceEntry, "source_key" | "observacoes">,
): FinanceEntryOrigin {
  // Lançamentos antigos guardavam a chave em `observacoes`.
  const key = entry.source_key || entry.observacoes
  if (!key) return "manual"
  if (key.startsWith("freight_revenue:")) return "frete"
  if (key.startsWith("fuel_refill:")) return "combustivel"
  if (key.startsWith("toll_charge:")) return "pedagio"
  if (key.startsWith("commission:")) return "comissao"
  if (key.startsWith("fixed_expense:")) return "fixo"
  if (key.startsWith("freight_cost:")) return "custo_frete"
  return "manual"
}

export function financeEntryOriginLabel(origin: FinanceEntryOrigin): string {
  return ORIGIN_LABELS[origin]
}
