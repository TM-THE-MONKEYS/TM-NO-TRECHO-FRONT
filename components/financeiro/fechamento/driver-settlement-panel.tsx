"use client"

import { AlertTriangle, ArrowLeft, HandCoins, Wallet, X } from "lucide-react"
import { useState } from "react"
import useSWR from "swr"
import { toast } from "sonner"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { QueryErrorState } from "@/components/shared/query-error-state"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  cancelDriverAdvance,
  getSettlementDetail,
  settlementKeys,
  undoDriverSettlement,
} from "@/lib/api/services/driver-settlements"
import { formatBRL } from "@/lib/format/currency"
import { formatCompetenciaLabel, formatDateBR } from "@/lib/format/dates"
import { formatCommissionPct } from "@/lib/motoristas/driver-status"
import { SEMANTIC } from "@/lib/ui/status-colors"
import { cn } from "@/lib/utils"
import type { DriverAdvance, DriverSettlement } from "@/types/driver-settlement"
import { AdvanceDialog } from "./advance-dialog"
import { CloseSettlementDialog } from "./close-settlement-dialog"
import { errorMessage } from "./settlement-format"
import { AdvanceRow, CommissionRow, SettlementRow } from "./settlement-rows"

type Competencia = { mes: number; ano: number }

export function DriverSettlementPanel({
  driverId,
  competencia,
  onBack,
  onChanged,
}: {
  driverId: string
  competencia: Competencia
  onBack: () => void
  onChanged: () => unknown
}) {
  const { data, error, isLoading, mutate } = useSWR(
    settlementKeys.detail(driverId, competencia),
    () => getSettlementDetail(driverId, competencia),
  )
  const [advanceOpen, setAdvanceOpen] = useState(false)
  const [closeOpen, setCloseOpen] = useState(false)
  const [cancelAdv, setCancelAdv] = useState<DriverAdvance | null>(null)
  const [undo, setUndo] = useState<DriverSettlement | null>(null)

  async function refresh() {
    await Promise.all([mutate(), onChanged()])
  }

  if (error) return <QueryErrorState onRetry={() => void mutate()} />
  if (isLoading || !data) {
    return (
      <div className="glass space-y-3 p-5">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    )
  }

  const { totals } = data
  const unpaid = data.comissoes.filter((c) => c.status === "pendente" || c.status === "vencido")
  const canClose = unpaid.length > 0 || data.adiantamentos_abertos.length > 0
  const history = data.adiantamentos_recentes.filter((a) => a.status !== "aberto")

  return (
    <div className="glass flex min-h-0 flex-col overflow-hidden">
      <div className="flex flex-wrap items-start gap-3 border-b p-4 sm:p-5">
        <Button variant="ghost" size="icon" className="-ml-2 lg:hidden" onClick={onBack} aria-label="Voltar para a lista">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg font-semibold">{data.driver_nome}</h2>
          <p className="text-sm text-muted-foreground">
            {formatCompetenciaLabel(data.competencia_mes, data.competencia_ano)}
            {data.commission_pct != null && ` · ${formatCommissionPct(data.commission_pct)}`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setAdvanceOpen(true)}>
            <HandCoins className="h-4 w-4" />
            Adiantamento
          </Button>
          <Button size="sm" onClick={() => setCloseOpen(true)} disabled={!canClose}>
            <Wallet className="h-4 w-4" />
            Fechar e pagar
          </Button>
        </div>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto p-4 sm:p-5">
        {data.commission_pct == null && (
          <div className={cn("flex gap-3 rounded-lg border p-3 text-sm", SEMANTIC.cautionSurface)}>
            <AlertTriangle className={cn("mt-0.5 h-4 w-4 shrink-0", SEMANTIC.cautionText)} />
            <p>
              Motorista sem percentual de comissão. Cadastre no perfil dele para que as próximas
              entregas gerem comissão.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Tile label="Comissões a pagar" value={totals.comissoes_a_pagar} hint={`${unpaid.length} ${unpaid.length === 1 ? "carga" : "cargas"}`} />
          <Tile label="Adiantamentos em aberto" value={-totals.adiantamentos_abertos} hint={`${data.adiantamentos_abertos.length} lançamento(s)`} />
          <Tile
            label={totals.liquido < 0 ? "Motorista deve" : "Líquido a pagar"}
            value={Math.abs(totals.liquido)}
            tone={totals.liquido < 0 ? "negative" : "strong"}
          />
        </div>

        <Section title="Comissões do mês" empty="Nenhuma comissão neste mês." count={data.comissoes.length}>
          {data.comissoes.map((c) => (
            <CommissionRow key={c.id} item={c} />
          ))}
        </Section>

        <Section
          title="Adiantamentos em aberto"
          empty="Nenhum adiantamento em aberto."
          count={data.adiantamentos_abertos.length}
        >
          {data.adiantamentos_abertos.map((a) => (
            <AdvanceRow
              key={a.id}
              item={a}
              action={
                a.origin_settlement_id ? null : (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => setCancelAdv(a)}
                    aria-label="Cancelar adiantamento"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )
              }
            />
          ))}
        </Section>

        {(data.fechamentos.length > 0 || history.length > 0) && (
          <Section title="Histórico" count={data.fechamentos.length + history.length}>
            {data.fechamentos.map((s) => (
              <SettlementRow key={s.id} item={s} onUndo={() => setUndo(s)} />
            ))}
            {history.map((a) => (
              <AdvanceRow key={a.id} item={a} />
            ))}
          </Section>
        )}
      </div>

      {advanceOpen && (
        <AdvanceDialog
          open
          onOpenChange={setAdvanceOpen}
          driverId={data.driver_id}
          driverName={data.driver_nome}
          onSaved={refresh}
        />
      )}
      {closeOpen && (
        <CloseSettlementDialog open onOpenChange={setCloseOpen} detail={data} onClosed={refresh} />
      )}
      <ConfirmDialog
        open={Boolean(cancelAdv)}
        onOpenChange={(o) => !o && setCancelAdv(null)}
        title="Cancelar adiantamento?"
        description={cancelAdv ? `${formatBRL(cancelAdv.valor)} de ${formatDateBR(cancelAdv.data)} deixa de ser descontado no fechamento.` : ""}
        confirmLabel="Cancelar adiantamento"
        onConfirm={async () => {
          if (!cancelAdv) return
          try {
            await cancelDriverAdvance(cancelAdv.id)
            toast.success("Adiantamento cancelado")
            setCancelAdv(null)
            await refresh()
          } catch (e) {
            toast.error(errorMessage(e, "Não foi possível cancelar."))
          }
        }}
      />
      <ConfirmDialog
        open={Boolean(undo)}
        onOpenChange={(o) => !o && setUndo(null)}
        title="Desfazer fechamento?"
        description="As comissões voltam a pendentes e os adiantamentos voltam a ficar em aberto. Use se o pagamento não aconteceu ou foi lançado errado."
        confirmLabel="Desfazer"
        onConfirm={async () => {
          if (!undo) return
          try {
            await undoDriverSettlement(undo.id)
            toast.success("Fechamento desfeito")
            setUndo(null)
            await refresh()
          } catch (e) {
            toast.error(errorMessage(e, "Não foi possível desfazer."))
          }
        }}
      />
    </div>
  )
}

function Tile({
  label,
  value,
  hint,
  tone,
}: {
  label: string
  value: number
  hint?: string
  tone?: "strong" | "negative"
}) {
  return (
    <div className={cn("rounded-xl border bg-background/40 p-3", tone === "strong" && "border-primary/30 bg-primary/5")}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p
        className={cn(
          "mt-1 text-lg font-semibold tabular-nums",
          tone === "negative" && SEMANTIC.negative,
        )}
      >
        {formatBRL(value)}
      </p>
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  )
}

function Section({
  title,
  count,
  empty,
  children,
}: {
  title: string
  count: number
  empty?: string
  children: React.ReactNode
}) {
  return (
    <section>
      <h3 className="mb-2 text-sm font-semibold">
        {title} <span className="font-normal text-muted-foreground">({count})</span>
      </h3>
      {count === 0 ? (
        <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="divide-y rounded-lg border">{children}</ul>
      )}
    </section>
  )
}
