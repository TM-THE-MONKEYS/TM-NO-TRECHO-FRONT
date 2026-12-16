"use client"

import Link from "next/link"
import { FileText, RotateCcw } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatBRL } from "@/lib/format/currency"
import { formatCompetenciaLabel, formatDateBR } from "@/lib/format/dates"
import { SEMANTIC } from "@/lib/ui/status-colors"
import { cn } from "@/lib/utils"
import type { DriverAdvance, DriverSettlement, SettlementCommission } from "@/types/driver-settlement"
import { ADVANCE_STATUS_LABEL, FORMA_PAGAMENTO_LABEL } from "./settlement-format"

export function CommissionRow({ item }: { item: SettlementCommission }) {
  const paid = item.status === "pago"
  return (
    <li className="flex items-center gap-3 px-3 py-2.5 text-sm">
      <div className="min-w-0 flex-1">
        <p className="truncate">
          <span className="font-mono text-xs font-semibold">{item.freight_code ?? "—"}</span>{" "}
          <span className="text-muted-foreground">{item.rota ?? ""}</span>
        </p>
        <p className="text-xs text-muted-foreground">
          {formatDateBR(item.data_vencimento)}
          {item.valor_frete != null && ` · frete ${formatBRL(item.valor_frete)}`}
        </p>
      </div>
      <span className="tabular-nums font-medium">{formatBRL(item.valor)}</span>
      {paid ? (
        <Badge variant="secondary">
          Pago{item.data_pagamento ? ` ${formatDateBR(item.data_pagamento)}` : ""}
        </Badge>
      ) : item.status === "vencido" ? (
        <Badge variant="destructive">Vencido</Badge>
      ) : (
        <Badge variant="outline" className="text-muted-foreground">A pagar</Badge>
      )}
    </li>
  )
}

export function AdvanceRow({ item, action }: { item: DriverAdvance; action?: React.ReactNode }) {
  const label = item.origin_settlement_id
    ? item.descricao ?? "Saldo devedor"
    : item.descricao ?? "Adiantamento"
  return (
    <li className="flex items-center gap-3 px-3 py-2.5 text-sm">
      <div className="min-w-0 flex-1">
        <p className="truncate">{label}</p>
        <p className="text-xs text-muted-foreground">
          {formatDateBR(item.data)}
          {item.forma_pagamento && ` · ${FORMA_PAGAMENTO_LABEL[item.forma_pagamento]}`}
          {item.status !== "aberto" && ` · ${ADVANCE_STATUS_LABEL[item.status]}`}
        </p>
      </div>
      <span className={cn("tabular-nums", item.status === "cancelado" && "text-muted-foreground line-through")}>
        −{formatBRL(item.valor)}
      </span>
      {action}
    </li>
  )
}

export function SettlementRow({ item, onUndo }: { item: DriverSettlement; onUndo: () => void }) {
  const undone = item.status === "desfeito"
  return (
    <li className="flex items-center gap-3 px-3 py-2.5 text-sm">
      <div className="min-w-0 flex-1">
        <p className={cn("truncate font-medium", undone && "text-muted-foreground line-through")}>
          Fechamento {formatCompetenciaLabel(item.competencia_mes, item.competencia_ano)}
        </p>
        <p className="text-xs text-muted-foreground">
          {formatDateBR(item.data_pagamento)} · comissões {formatBRL(item.total_comissoes)} − adiantamentos{" "}
          {formatBRL(item.total_adiantamentos)}
          {item.saldo_devedor > 0 && ` · saldo devedor ${formatBRL(item.saldo_devedor)}`}
          {undone && " · desfeito"}
        </p>
      </div>
      <span className={cn("tabular-nums font-medium", SEMANTIC.positive, undone && "text-muted-foreground")}>
        {formatBRL(item.valor_pago)}
      </span>
      <Button asChild variant="ghost" size="icon" className="h-7 w-7" aria-label="Abrir recibo" title="Recibo">
        <Link href={`/dashboard/financeiro/fechamento/recibo/${encodeURIComponent(item.id)}`}>
          <FileText className="h-4 w-4" />
        </Link>
      </Button>
      {!undone && (
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onUndo} aria-label="Desfazer fechamento">
          <RotateCcw className="h-4 w-4" />
        </Button>
      )}
    </li>
  )
}
