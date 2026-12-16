import { formatDateBR } from "@/lib/format/dates"
import type { AdvanceStatus, DriverSettlement, FormaPagamento } from "@/types/driver-settlement"

export const FORMA_PAGAMENTO_LABEL: Record<FormaPagamento, string> = {
  pix: "Pix",
  dinheiro: "Dinheiro",
  transferencia: "Transferência",
  outro: "Outro",
}

export const ADVANCE_STATUS_LABEL: Record<AdvanceStatus, string> = {
  aberto: "Em aberto",
  descontado: "Descontado",
  cancelado: "Cancelado",
}

export function errorMessage(e: unknown, fallback: string): string {
  return e instanceof Error && e.message ? e.message : fallback
}

export function settlementLabel(s: DriverSettlement): string {
  return `Fechado em ${formatDateBR(s.data_pagamento)}`
}
