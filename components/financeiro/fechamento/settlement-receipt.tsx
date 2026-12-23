"use client"

import Link from "next/link"
import { ArrowLeft, Printer } from "lucide-react"
import useSWR from "swr"
import { AppCanvas } from "@/components/layout/app-canvas"
import { QueryErrorState } from "@/components/shared/query-error-state"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { getSettlementReceipt, settlementKeys } from "@/lib/api/services/driver-settlements"
import { formatBRL } from "@/lib/format/currency"
import { formatCompetenciaLabel, formatDateBR } from "@/lib/format/dates"
import type { SettlementReceipt } from "@/types/driver-settlement"
import { FORMA_PAGAMENTO_LABEL } from "./settlement-format"

/** Recibo de um fechamento, pronto para imprimir ou salvar em PDF pelo navegador. */
export function SettlementReceiptView({
  settlementId,
  audience,
}: {
  settlementId: string
  /** "financeiro" volta ao fechamento do motorista; "motorista" volta a Meus pagamentos. */
  audience: "financeiro" | "motorista"
}) {
  const { data, error, isLoading, mutate } = useSWR(settlementKeys.receipt(settlementId), () =>
    getSettlementReceipt(settlementId),
  )
  const backHref =
    audience === "motorista"
      ? "/dashboard/conta/pagamentos"
      : data
        ? `/dashboard/financeiro/fechamento?motorista=${encodeURIComponent(data.settlement.driver_id)}`
        : "/dashboard/financeiro/fechamento"

  return (
    <AppCanvas>
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 pb-6 pt-1">
        <div className="flex items-center justify-between gap-3 print:hidden">
          <Button asChild variant="ghost" size="sm">
            <Link href={backHref}>
              <ArrowLeft className="mr-1.5 h-4 w-4" />
              Voltar
            </Link>
          </Button>
          <Button size="sm" onClick={() => window.print()} disabled={!data}>
            <Printer className="mr-1.5 h-4 w-4" />
            Imprimir ou salvar PDF
          </Button>
        </div>
        {error ? (
          <QueryErrorState title="Não foi possível abrir o recibo" onRetry={() => void mutate()} />
        ) : isLoading || !data ? (
          <Skeleton className="h-[520px] w-full rounded-xl" />
        ) : (
          <ReceiptSheet receipt={data} />
        )}
      </div>
    </AppCanvas>
  )
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={strong ? "flex justify-between border-t border-zinc-300 pt-2 text-base font-semibold" : "flex justify-between"}>
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  )
}

export function ReceiptSheet({ receipt }: { receipt: SettlementReceipt }) {
  const s = receipt.settlement
  const undone = s.status === "desfeito"
  const competencia = formatCompetenciaLabel(s.competencia_mes, s.competencia_ano)
  return (
    <article
      className="print-area relative rounded-xl border bg-white p-8 text-sm text-zinc-900 shadow-sm"
      aria-label="Recibo de pagamento"
    >
      {undone && (
        <p className="mb-4 rounded-md border border-red-300 bg-red-50 px-3 py-2 text-center font-semibold text-red-700">
          Fechamento desfeito: este recibo não vale como comprovante.
        </p>
      )}
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-300 pb-4">
        <div>
          <p className="text-lg font-semibold">{receipt.empresa_nome}</p>
          {receipt.empresa_documento && <p className="text-zinc-600">CNPJ/CPF {receipt.empresa_documento}</p>}
        </div>
        <div className="text-right">
          <p className="text-lg font-semibold">Recibo de pagamento</p>
          <p className="capitalize text-zinc-600">Competência {competencia}</p>
        </div>
      </header>

      <section className="grid grid-cols-1 gap-1 border-b border-zinc-300 py-4 sm:grid-cols-2">
        <p>
          <span className="text-zinc-600">Motorista: </span>
          <span className="font-medium">{receipt.driver_nome}</span>
        </p>
        <p>
          <span className="text-zinc-600">CPF: </span>
          {receipt.driver_cpf_mascarado}
        </p>
        <p>
          <span className="text-zinc-600">Data do pagamento: </span>
          {formatDateBR(s.data_pagamento)}
        </p>
        <p>
          <span className="text-zinc-600">Nº: </span>
          <span className="font-mono text-xs">{s.id.slice(0, 8).toUpperCase()}</span>
        </p>
      </section>

      {receipt.detalhado && receipt.comissoes.length > 0 && (
        <section className="border-b border-zinc-300 py-4">
          <h2 className="mb-2 font-semibold">Comissões pagas</h2>
          <table className="w-full">
            <thead className="text-left text-xs text-zinc-600">
              <tr>
                <th className="pb-1 font-medium">Frete</th>
                <th className="pb-1 font-medium">Rota</th>
                <th className="pb-1 text-right font-medium">Valor</th>
              </tr>
            </thead>
            <tbody>
              {receipt.comissoes.map((c, i) => (
                <tr key={`${c.freight_code}-${i}`} className="border-t border-zinc-200">
                  <td className="py-1 pr-2">{c.freight_code ?? "—"}</td>
                  <td className="py-1 pr-2">{c.rota ?? "—"}</td>
                  <td className="py-1 text-right tabular-nums">{formatBRL(c.valor)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {receipt.adiantamentos.length > 0 && (
        <section className="border-b border-zinc-300 py-4">
          <h2 className="mb-2 font-semibold">Adiantamentos descontados</h2>
          <ul className="flex flex-col gap-1">
            {receipt.adiantamentos.map((a, i) => (
              <li key={`${a.data}-${i}`} className="flex justify-between gap-3">
                <span>
                  {formatDateBR(a.data)}
                  {a.descricao ? ` · ${a.descricao}` : ""}
                  {a.forma_pagamento ? ` · ${FORMA_PAGAMENTO_LABEL[a.forma_pagamento] ?? a.forma_pagamento}` : ""}
                </span>
                <span className="tabular-nums">−{formatBRL(a.valor)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-1.5 py-4">
        <Row label="Comissões do período" value={formatBRL(s.total_comissoes)} />
        <Row label="Adiantamentos descontados" value={`−${formatBRL(s.total_adiantamentos)}`} />
        {s.saldo_devedor > 0 && (
          <Row label="Saldo devedor (desconta no próximo fechamento)" value={formatBRL(s.saldo_devedor)} />
        )}
        <Row label="Valor pago" value={formatBRL(s.valor_pago)} strong />
      </section>

      {s.observacoes && <p className="pb-4 text-zinc-700">Observações: {s.observacoes}</p>}

      <footer className="mt-10 grid grid-cols-1 gap-10 sm:grid-cols-2">
        <div className="border-t border-zinc-400 pt-1 text-center text-xs text-zinc-600">
          {receipt.driver_nome}
          <br />
          Motorista
        </div>
        <div className="border-t border-zinc-400 pt-1 text-center text-xs text-zinc-600">
          {receipt.fechado_por ?? receipt.empresa_nome}
          <br />
          Responsável pelo pagamento
        </div>
      </footer>
    </article>
  )
}
