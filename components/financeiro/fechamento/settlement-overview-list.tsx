"use client"

import { CheckCircle2, ChevronRight, Search } from "lucide-react"
import { useMemo, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { formatBRL } from "@/lib/format/currency"
import { SEMANTIC } from "@/lib/ui/status-colors"
import { cn } from "@/lib/utils"
import type { SettlementOverview, SettlementOverviewRow } from "@/types/driver-settlement"
import { settlementLabel } from "./settlement-format"

function hasValues(r: SettlementOverviewRow): boolean {
  return r.totals.comissoes_a_pagar > 0 || r.totals.adiantamentos_abertos > 0
}

function RowStatus({ row }: { row: SettlementOverviewRow }) {
  if (row.qtd_comissoes_a_pagar > 0) {
    return (
      <Badge variant="outline" className="text-muted-foreground">
        {row.qtd_comissoes_a_pagar} {row.qtd_comissoes_a_pagar === 1 ? "carga" : "cargas"} a pagar
      </Badge>
    )
  }
  if (row.ultimo_fechamento) {
    return (
      <Badge variant="secondary" className="gap-1">
        <CheckCircle2 className="h-3 w-3" />
        {settlementLabel(row.ultimo_fechamento)}
      </Badge>
    )
  }
  if (row.totals.adiantamentos_abertos > 0) {
    return <Badge variant="outline">Só adiantamento</Badge>
  }
  return <span className="text-xs text-muted-foreground">Nada no mês</span>
}

export function SettlementOverviewList({
  data,
  isLoading,
  selectedId,
  onSelect,
}: {
  data: SettlementOverview | undefined
  isLoading: boolean
  selectedId?: string
  onSelect: (driverId: string) => void
}) {
  const [query, setQuery] = useState("")
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return [...(data?.rows ?? [])]
      .filter((r) => !q || r.driver_nome.toLowerCase().includes(q))
      // Quem tem valor no mês primeiro; depois por nome.
      .sort(
        (a, b) =>
          Number(hasValues(b)) - Number(hasValues(a)) ||
          a.driver_nome.localeCompare(b.driver_nome, "pt-BR"),
      )
  }, [data, query])

  return (
    <div className="glass flex min-h-0 flex-col overflow-hidden">
      <div className="grid grid-cols-3 items-end gap-2 border-b px-3 py-4 sm:px-4 text-center">
        <Total label="Comissões a pagar" value={data?.totals.comissoes_a_pagar} />
        <Total label="Adiantado" value={data?.totals.adiantamentos_abertos} />
        <Total label="Líquido" value={data?.totals.liquido} strong />
      </div>
      <div className="relative border-b p-3">
        <Search className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar motorista"
          aria-label="Buscar motorista"
          className="pl-8"
        />
      </div>
      <div className="flex-1 overflow-y-auto">
        {isLoading && !data ? (
          <div className="space-y-2 p-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <p className="p-6 text-center text-sm text-muted-foreground">
            Nenhum motorista encontrado.
          </p>
        ) : (
          <ul className="divide-y">
            {rows.map((r) => (
              <li key={r.driver_id}>
                <button
                  type="button"
                  onClick={() => onSelect(r.driver_id)}
                  aria-current={selectedId === r.driver_id ? "true" : undefined}
                  className={cn(
                    "flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/50",
                    selectedId === r.driver_id && "bg-primary/5",
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{r.driver_nome}</p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      <RowStatus row={r} />
                      {r.driver_status === "inativo" && <Badge variant="secondary">Inativo</Badge>}
                    </div>
                  </div>
                  {hasValues(r) && (
                    <div className="text-right">
                      <p
                        className={cn(
                          "text-sm font-semibold tabular-nums",
                          r.totals.liquido < 0 && SEMANTIC.negative,
                        )}
                      >
                        {formatBRL(r.totals.liquido)}
                      </p>
                      <p className="text-[11px] text-muted-foreground">líquido</p>
                    </div>
                  )}
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function Total({ label, value, strong }: { label: string; value?: number; strong?: boolean }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] uppercase leading-tight tracking-wide text-muted-foreground">{label}</p>
      <p className={cn("mt-0.5 whitespace-nowrap text-[13px] tabular-nums tracking-tight sm:text-sm", strong && "font-semibold")}>
        {value == null ? "—" : formatBRL(value)}
      </p>
    </div>
  )
}
