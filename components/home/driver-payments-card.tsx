"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import useSWR from "swr"
import { Skeleton } from "@/components/ui/skeleton"
import { getMyPayments, settlementKeys } from "@/lib/api/services/driver-settlements"
import { formatBRL } from "@/lib/format/currency"
import { formatCompetenciaLabel, formatDateBR } from "@/lib/format/dates"
import { cn } from "@/lib/utils"
import { HOME_FOCUS, HomeBlockError, HomeSection } from "./home-ui"

/** Início do motorista: só os totais do mês (sem comissão por carga). */
export function DriverPaymentsCard({ delay = 0 }: { delay?: number }) {
  const { data, error, isLoading, mutate } = useSWR(settlementKeys.mine(), getMyPayments)
  const last = data?.fechamentos[0]

  return (
    <HomeSection
      id="meus-pagamentos"
      title="Meus pagamentos"
      description={data ? `Competência ${formatCompetenciaLabel(data.mes_atual.competencia_mes, data.mes_atual.competencia_ano)}` : undefined}
      delay={delay}
      action={
        <Link
          href="/dashboard/conta/pagamentos"
          className={cn("inline-flex items-center gap-1 rounded-md text-sm font-medium text-primary", HOME_FOCUS)}
        >
          Ver tudo
          <ArrowRight className="h-4 w-4" />
        </Link>
      }
    >
      {error ? (
        <HomeBlockError message="Não foi possível ler seus pagamentos agora." onRetry={() => void mutate()} />
      ) : isLoading || !data ? (
        <Skeleton className="h-24 w-full" />
      ) : (
        <dl className="grid gap-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Comissões a receber</dt>
            <dd className="tabular-nums">{formatBRL(data.mes_atual.comissoes_a_receber)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Adiantamentos em aberto</dt>
            <dd className="tabular-nums">
              {data.mes_atual.adiantamentos_abertos > 0 ? "−" : ""}
              {formatBRL(data.mes_atual.adiantamentos_abertos)}
            </dd>
          </div>
          <div className="flex justify-between border-t pt-2 font-semibold">
            <dt>Previsto a receber</dt>
            <dd className="tabular-nums">{formatBRL(data.mes_atual.liquido_previsto)}</dd>
          </div>
          {last && (
            <p className="text-xs text-muted-foreground">
              Último pagamento: {formatBRL(last.valor_pago)} em {formatDateBR(last.data_pagamento)}
            </p>
          )}
        </dl>
      )}
    </HomeSection>
  )
}
