"use client"

import { Wallet } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { FormDialog } from "@/components/shared/form-dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { closeDriverSettlement } from "@/lib/api/services/driver-settlements"
import { formatBRL } from "@/lib/format/currency"
import { formatCompetenciaLabel } from "@/lib/format/dates"
import { todayLocalISO } from "@/lib/format/money-input"
import { SEMANTIC } from "@/lib/ui/status-colors"
import { cn } from "@/lib/utils"
import type { SettlementDetail } from "@/types/driver-settlement"
import { errorMessage } from "./settlement-format"

/** Montado só enquanto aberto (o pai renderiza condicionalmente): o estado nasce limpo. */
export function CloseSettlementDialog({
  open,
  onOpenChange,
  detail,
  onClosed,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  detail: SettlementDetail
  onClosed: () => unknown
}) {
  const [dataPagamento, setDataPagamento] = useState(todayLocalISO)
  const [observacoes, setObservacoes] = useState("")
  const [error, setError] = useState<string | null>(null)
  const { totals } = detail
  const qtd = detail.comissoes.filter(
    (c) => c.status === "pendente" || c.status === "vencido",
  ).length
  const saldoDevedor = totals.liquido < 0 ? -totals.liquido : 0

  async function handleSubmit() {
    if (dataPagamento > todayLocalISO()) {
      setError("A data de pagamento não pode ser no futuro.")
      return
    }
    try {
      await closeDriverSettlement({
        driver_id: detail.driver_id,
        competencia_mes: detail.competencia_mes,
        competencia_ano: detail.competencia_ano,
        data_pagamento: dataPagamento,
        observacoes: observacoes.trim() || undefined,
        liquido_esperado: totals.liquido,
      })
      toast.success(
        saldoDevedor > 0
          ? `Fechamento feito. Saldo devedor de ${formatBRL(saldoDevedor)} passa para o próximo.`
          : `Fechamento feito: ${formatBRL(totals.liquido)} pagos a ${detail.driver_nome}.`,
      )
      await onClosed()
      onOpenChange(false)
    } catch (e) {
      setError(errorMessage(e, "Não foi possível fechar."))
      await onClosed() // recarrega: os valores podem ter mudado
    }
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Fechar e pagar"
      description={`${detail.driver_nome} · ${formatCompetenciaLabel(detail.competencia_mes, detail.competencia_ano)}`}
      icon={Wallet}
      submitLabel={saldoDevedor > 0 ? "Fechar sem pagamento" : `Pagar ${formatBRL(totals.liquido)}`}
      submittingLabel="Fechando..."
      onSubmit={handleSubmit}
    >
      <dl className="space-y-2 rounded-xl border bg-muted/30 p-4 text-sm">
        <Line label={`Comissões (${qtd} ${qtd === 1 ? "carga" : "cargas"})`} value={totals.comissoes_a_pagar} />
        <Line label="(−) Adiantamentos em aberto" value={-totals.adiantamentos_abertos} />
        <div className="border-t pt-2">
          <Line
            label={saldoDevedor > 0 ? "Pagar agora" : "Líquido a pagar"}
            value={Math.max(totals.liquido, 0)}
            strong
          />
        </div>
      </dl>
      {saldoDevedor > 0 && (
        <p className={cn("rounded-lg border p-3 text-sm", SEMANTIC.cautionSurface)}>
          Os adiantamentos passam das comissões em {formatBRL(saldoDevedor)}. Esse saldo vira um
          adiantamento em aberto e é descontado no próximo fechamento.
        </p>
      )}
      <p className="text-xs text-muted-foreground">
        As comissões ficam como pagas no financeiro e os adiantamentos como descontados. Dá para
        desfazer depois no histórico.
      </p>
      <div className="space-y-1.5">
        <Label htmlFor="fech-data">Data do pagamento</Label>
        <Input
          id="fech-data"
          type="date"
          max={todayLocalISO()}
          value={dataPagamento}
          onChange={(e) => setDataPagamento(e.target.value)}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="fech-obs">Observação (opcional)</Label>
        <Textarea
          id="fech-obs"
          maxLength={500}
          rows={2}
          value={observacoes}
          onChange={(e) => setObservacoes(e.target.value)}
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </FormDialog>
  )
}

function Line({ label, value, strong }: { label: string; value: number; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className={cn("text-muted-foreground", strong && "font-medium text-foreground")}>
        {label}
      </dt>
      <dd className={cn("tabular-nums", strong && "text-base font-semibold")}>
        {formatBRL(value)}
      </dd>
    </div>
  )
}
