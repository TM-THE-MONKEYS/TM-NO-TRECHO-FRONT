"use client"

import Link from "next/link"
import { FileText } from "lucide-react"
import useSWR from "swr"
import { AppCanvas } from "@/components/layout/app-canvas"
import { PageHeader } from "@/components/shared/page-header"
import { QueryErrorState } from "@/components/shared/query-error-state"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { getMyPayments, settlementKeys } from "@/lib/api/services/driver-settlements"
import { ApiError } from "@/lib/api/errors"
import { formatBRL } from "@/lib/format/currency"
import { formatCompetenciaLabel, formatDateBR } from "@/lib/format/dates"

const minus = (v: number) => (v > 0 ? `−${formatBRL(v)}` : formatBRL(v))

/** "Meus pagamentos" do motorista: totais do mês, adiantamentos e recibos. */
export function MyPaymentsView() {
  const { data, error, isLoading, mutate } = useSWR(settlementKeys.mine(), getMyPayments)

  const notDriver = error instanceof ApiError && (error.status === 403 || error.status === 404)

  return (
    <AppCanvas>
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 pb-6">
        <PageHeader title="Meus pagamentos" description="Comissões, adiantamentos e recibos" density="compact" />
        {notDriver ? (
          <p className="text-sm text-muted-foreground">
            Esta página é do motorista. Seu usuário não está vinculado a um cadastro de motorista.
          </p>
        ) : error ? (
          <QueryErrorState onRetry={() => void mutate()} />
        ) : isLoading || !data ? (
          <Skeleton className="h-64 w-full rounded-xl" />
        ) : (
          <>
            <section className="glass flex flex-col gap-2 p-5 text-sm">
              <h2 className="text-base font-semibold capitalize">
                {formatCompetenciaLabel(data.mes_atual.competencia_mes, data.mes_atual.competencia_ano)}
              </h2>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Comissões a receber</span>
                <span className="tabular-nums">{formatBRL(data.mes_atual.comissoes_a_receber)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Adiantamentos em aberto</span>
                <span className="tabular-nums">{minus(data.mes_atual.adiantamentos_abertos)}</span>
              </div>
              <div className="flex justify-between border-t pt-2 font-semibold">
                <span>Previsto a receber</span>
                <span className="tabular-nums">{formatBRL(data.mes_atual.liquido_previsto)}</span>
              </div>
            </section>

            <section className="glass flex flex-col gap-2 p-5 text-sm">
              <h2 className="text-base font-semibold">Adiantamentos em aberto</h2>
              {data.adiantamentos_abertos.length === 0 ? (
                <p className="text-muted-foreground">Nenhum adiantamento em aberto.</p>
              ) : (
                <ul className="divide-y">
                  {data.adiantamentos_abertos.map((a, i) => (
                    <li key={`${a.data}-${i}`} className="flex justify-between gap-3 py-2">
                      <span>
                        {formatDateBR(a.data)}
                        {a.descricao ? ` · ${a.descricao}` : ""}
                      </span>
                      <span className="tabular-nums">{formatBRL(a.valor)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="glass flex flex-col gap-2 p-5 text-sm">
              <h2 className="text-base font-semibold">Pagamentos recebidos</h2>
              {data.fechamentos.length === 0 ? (
                <p className="text-muted-foreground">Nenhum fechamento ainda.</p>
              ) : (
                <ul className="divide-y">
                  {data.fechamentos.map((s) => (
                    <li key={s.id} className="flex items-center gap-3 py-2">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium capitalize">
                          {formatCompetenciaLabel(s.competencia_mes, s.competencia_ano)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Pago em {formatDateBR(s.data_pagamento)} · comissões {formatBRL(s.total_comissoes)} −
                          adiantamentos {formatBRL(s.total_adiantamentos)}
                          {s.saldo_devedor > 0 && ` · saldo devedor ${formatBRL(s.saldo_devedor)}`}
                        </p>
                      </div>
                      <span className="font-medium tabular-nums">{formatBRL(s.valor_pago)}</span>
                      <Button asChild variant="ghost" size="icon" className="h-8 w-8" aria-label="Abrir recibo">
                        <Link href={`/dashboard/conta/pagamentos/recibo/${encodeURIComponent(s.id)}`}>
                          <FileText className="h-4 w-4" />
                        </Link>
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </AppCanvas>
  )
}
